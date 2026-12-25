local obs = obslua

local consts = require('streamoscope-bridge.consts')
local c_pointer = require('streamoscope-bridge.utils.obs.c_pointer')
local libobs = require('streamoscope-bridge.utils.obs.libobs')

local TargetOwners = {}

TargetOwners.__index = TargetOwners

local function read_published_owners(library)
    local owners = {}
    local config = obs.obs_frontend_get_profile_config()
    local payload = config ~= nil and obs.config_get_string(config, consts.PARAMETER_SECTION, consts.PARAMETER_NAME) or nil

    if payload == nil or payload == '' then
        return owners
    end

    local data = library.obs_data_create_from_json(payload)

    if data == nil then
        return owners
    end

    libobs.each_item(library, data, 'outputs', function(item)
        local fingerprint = c_pointer.read_non_empty_text(library.obs_data_get_string(item, 'id'))
        local target_id = c_pointer.read_non_empty_text(library.obs_data_get_string(item, 'targetId'))

        if fingerprint ~= nil and target_id ~= nil then
            owners[fingerprint] = target_id
        end
    end)
    library.obs_data_release(data)

    return owners
end

local function is_allowed(target, output)
    return target.is_enabled or not output.is_active
end

local function find_target(targets, field, value)
    if value == nil then
        return nil, 0
    end

    local found = nil
    local count = 0

    for _index, target in ipairs(targets) do
        if target[field] == value then
            found = found or target
            count = count + 1
        end
    end

    return found, count
end

local function list_free_targets(targets, taken, is_enabled_only)
    local free_targets = {}

    for _index, target in ipairs(targets) do
        local is_suitable = target.is_enabled or not is_enabled_only

        if target.target_id ~= nil and not taken[target.target_id] and is_suitable then
            free_targets[#free_targets + 1] = target
        end
    end

    return free_targets
end

local function guess_owner(self, output, free_targets)
    local published_owner = find_target(free_targets, 'target_id', self.published_owners[output.id])

    if published_owner ~= nil then
        return published_owner
    end

    local same_settings_owner = find_target(free_targets, 'id', output.id)

    if same_settings_owner ~= nil then
        return same_settings_owner
    end

    local previous_settings_owner = find_target(free_targets, 'target_id', self.fingerprint_owners[output.id])

    if previous_settings_owner ~= nil then
        return previous_settings_owner
    end

    local same_key_owner, same_key_count = find_target(free_targets, 'key_id', output.key_id)

    return same_key_count == 1 and same_key_owner or nil
end

local function find_owner(self, output, targets, taken)
    local remembered_owner = find_target(targets, 'target_id', self.handle_owners[output.handle])
    local is_remembered_free = remembered_owner ~= nil and not taken[remembered_owner.target_id]
    local free_targets = list_free_targets(targets, taken, output.is_active)

    if not is_remembered_free then
        local is_only_choice = output.is_active and #free_targets == 1
        local guessed_owner = guess_owner(self, output, free_targets) or guess_owner(self, output, list_free_targets(targets, taken, false))

        return guessed_owner or is_only_choice and free_targets[1] or nil
    end

    if is_allowed(remembered_owner, output) then
        return remembered_owner
    end

    return find_target(free_targets, 'id', output.id) or remembered_owner
end

local function is_remembered(self, output, targets)
    local owner = find_target(targets, 'target_id', self.handle_owners[output.handle])

    return owner ~= nil and is_allowed(owner, output)
end

local function list_outputs_by_priority(self, outputs, targets)
    local groups = {
        {},
        {},
        {},
        {},
    }

    for _index, output in ipairs(outputs) do
        if output.name == consts.MULTI_RTMP_OUTPUT_NAME and output.handle ~= nil then
            local activity_shift = output.is_active and 0 or 2
            local memory_shift = is_remembered(self, output, targets) and 1 or 2
            local group = groups[activity_shift + memory_shift]

            group[#group + 1] = output
        end
    end

    local ordered_outputs = {}

    for _index, group in ipairs(groups) do
        for _output_index, output in ipairs(group) do
            ordered_outputs[#ordered_outputs + 1] = output
        end
    end

    return ordered_outputs
end

function TargetOwners.new()
    return setmetatable({
        fingerprint_owners = {},
        handle_owners = {},
    }, TargetOwners)
end

function TargetOwners:assign(library, outputs, targets)
    if self.published_owners == nil then
        local owners_read, published_owners = pcall(read_published_owners, library)

        self.published_owners = owners_read and published_owners or {}
    end

    local taken = {}
    local handle_owners = {}

    for _index, output in ipairs(list_outputs_by_priority(self, outputs, targets)) do
        local owner = find_owner(self, output, targets, taken)

        if owner ~= nil then
            taken[owner.target_id] = true
            output.target_id = owner.target_id
        end

        handle_owners[output.handle] = output.target_id or self.handle_owners[output.handle]
    end

    for _index, target in ipairs(targets) do
        if target.target_id ~= nil then
            self.fingerprint_owners[target.id] = target.target_id
        end
    end

    self.handle_owners = handle_owners
    self.published_owners = {}
end

return TargetOwners
