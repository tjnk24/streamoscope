local ffi = require('ffi')

local consts = require('streamoscope-bridge.consts')
local OutputFingerprint = require('streamoscope-bridge.outputs.output_fingerprint')
local TargetOwners = require('streamoscope-bridge.outputs.target_owners')
local text_file = require('streamoscope-bridge.utils.files.text_file')
local c_pointer = require('streamoscope-bridge.utils.obs.c_pointer')
local libobs = require('streamoscope-bridge.utils.obs.libobs')
local wide_string = require('streamoscope-bridge.utils.windows.wide_string')

local MultiRtmpTargets = {}

MultiRtmpTargets.__index = MultiRtmpTargets

local function define_types()
    libobs.declare({
        'void *obs_data_create_from_json_file(const char *path);',
        'void *obs_data_create_from_json(const char *json);',
        'void *obs_data_get_obj(void *data, const char *name);',
        'bool obs_data_get_bool(void *data, const char *name);',
        'bool obs_data_has_user_value(void *data, const char *name);',
        'void *obs_get_module(const char *name);',
        'const char *obs_get_module_binary_path(void *module);',
        'uint32_t GetFileVersionInfoSizeW(const uint16_t *path, uint32_t *handle);',
        'int GetFileVersionInfoW(const uint16_t *path, uint32_t handle, uint32_t length, void *data);',
        'int VerQueryValueW(const void *block, const uint16_t *subBlock, void **buffer, uint32_t *length);',
    })
end

local function read_config_path(self)
    if self.frontend == nil then
        return nil
    end

    local profile_path = libobs.take_text(self.libobs, self.frontend.obs_frontend_get_current_profile_path())

    if profile_path == nil or profile_path == '' then
        return nil
    end

    return string.gsub(profile_path, consts.PATH_TRAILING_SEPARATOR_PATTERN, '') .. '/' .. consts.MULTI_RTMP_CONFIG_FILE
end

local function read_file_version(path)
    local version_dll = ffi.load('version')
    local wide_path = wide_string.from_text(path)
    local size = version_dll.GetFileVersionInfoSizeW(wide_path, nil)

    if size == 0 then
        return nil
    end

    local block = ffi.new('uint8_t[?]', size)
    local fixed_info = ffi.new('void *[1]')
    local fixed_info_length = ffi.new('uint32_t[1]')

    if version_dll.GetFileVersionInfoW(wide_path, 0, size, block) == 0 then
        return nil
    end

    if version_dll.VerQueryValueW(block, wide_string.from_text(consts.FILE_VERSION_ROOT_BLOCK), fixed_info, fixed_info_length) == 0 then
        return nil
    end

    local fields = ffi.cast('uint32_t *', fixed_info[0])
    local high = fields[consts.FILE_VERSION_HIGH_FIELD_INDEX]
    local low = fields[consts.FILE_VERSION_LOW_FIELD_INDEX]

    return string.format(
        consts.FILE_VERSION_TEMPLATE,
        bit.rshift(high, consts.FILE_VERSION_PART_BITS),
        bit.band(high, consts.FILE_VERSION_PART_MASK),
        bit.rshift(low, consts.FILE_VERSION_PART_BITS),
        bit.band(low, consts.FILE_VERSION_PART_MASK)
    )
end

local function read_plugin_version(self)
    local module = self.libobs.obs_get_module(consts.MULTI_RTMP_MODULE_NAME)

    if module == nil then
        return nil
    end

    local binary_path = c_pointer.read_non_empty_text(self.libobs.obs_get_module_binary_path(module))

    return binary_path ~= nil and read_file_version(binary_path) or nil
end

local function report_unreadable(self, is_unreadable)
    if is_unreadable and not self.is_unreadable and self.journal ~= nil then
        local version_read, version = pcall(read_plugin_version, self)
        local plugin_version = version_read and version or consts.MULTI_RTMP_UNKNOWN_VERSION

        self.journal:log('WARN', string.format(consts.MULTI_RTMP_UNREADABLE_TEMPLATE, plugin_version))
    end

    self.is_unreadable = is_unreadable
end

local function describe_target(self, item)
    local service = self.libobs.obs_data_get_obj(item, 'service-param')

    if service == nil then
        return nil
    end

    local server = c_pointer.read_non_empty_text(self.libobs.obs_data_get_string(service, 'server'))
    local key = c_pointer.non_empty_text(self.libobs.obs_data_get_string(service, 'key')) or ''
    local token = c_pointer.non_empty_text(self.libobs.obs_data_get_string(service, 'bearer_token')) or ''
    local has_enabled_flag = self.libobs.obs_data_has_user_value(item, 'enabled')

    local described = {
        target_id = c_pointer.read_non_empty_text(self.libobs.obs_data_get_string(item, 'id')),
        is_enabled = not has_enabled_flag or self.libobs.obs_data_get_bool(item, 'enabled'),
        id = self.fingerprint:compute({server or '', key, token}),
        key_id = self.fingerprint:compute_key(key, token),
        server = server,
        title = c_pointer.read_non_empty_text(self.libobs.obs_data_get_string(item, 'name')),
    }

    self.libobs.obs_data_release(service)

    return described
end

local function read_targets(self, data)
    local found = {}

    local has_targets = libobs.each_item(self.libobs, data, 'targets', function(item)
        local described = describe_target(self, item)

        if described ~= nil and described.id ~= nil then
            found[#found + 1] = described
        end
    end)

    return has_targets and found or nil
end

local function refresh(self)
    self.config_path = self.config_path or read_config_path(self)

    local stamp = self.config_path ~= nil and text_file.stamp(self.config_path) or nil

    if stamp == nil then
        self.stamp = nil
        self.found = {}
        report_unreadable(self, false)

        return
    end

    if stamp == self.stamp then
        return
    end

    local data = self.libobs.obs_data_create_from_json_file(self.config_path)
    local found = nil

    if data ~= nil then
        local read_safely, targets = pcall(read_targets, self, data)

        self.libobs.obs_data_release(data)
        found = read_safely and targets or nil
    end

    local is_worth_retrying = found == nil and not self.is_unreadable

    self.stamp = not is_worth_retrying and stamp or nil
    self.found = found or {}
    report_unreadable(self, found == nil)
end

function MultiRtmpTargets.new(journal)
    local self = setmetatable({
        found = {},
        is_unreadable = false,
        journal = journal,
        owners = TargetOwners.new(),
    }, MultiRtmpTargets)

    define_types()

    local library, frontend = libobs.load()

    if library == nil then
        return self
    end

    local fingerprint_created, fingerprint = pcall(OutputFingerprint.new)

    if not fingerprint_created then
        return self
    end

    self.libobs = library
    self.frontend = frontend
    self.fingerprint = fingerprint

    return self
end

function MultiRtmpTargets:handle_profile_change()
    self.config_path = nil
    self.stamp = nil
    self.found = {}
    self.owners = TargetOwners.new()
end

function MultiRtmpTargets:read()
    if self.libobs == nil then
        return {}
    end

    refresh(self)

    return self.found
end

function MultiRtmpTargets:assign_owners(outputs)
    if self.libobs ~= nil then
        self.owners:assign(self.libobs, outputs, self.found)
    end
end

function MultiRtmpTargets:close()
    if self.fingerprint ~= nil then
        self.fingerprint:close()
    end

    self.fingerprint = nil
    self.libobs = nil
    self.frontend = nil
    self.found = {}
end

return MultiRtmpTargets
