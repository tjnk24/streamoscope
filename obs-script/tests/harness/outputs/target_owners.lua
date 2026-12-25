local consts = require('streamoscope-bridge.consts')
local MultiRtmpTargets = require('streamoscope-bridge.outputs.multi_rtmp_targets')
local OutputFingerprint = require('streamoscope-bridge.outputs.output_fingerprint')
local publisher = require('streamoscope-bridge.publisher')
local text_file = require('streamoscope-bridge.utils.files.text_file')

local parameter_path = consts.PARAMETER_SECTION .. '/' .. consts.PARAMETER_NAME
local profile_directory = root .. 'owners-profile'
local config_path = profile_directory .. '/' .. consts.MULTI_RTMP_CONFIG_FILE
local fingerprint = OutputFingerprint.new()
local saved_targets = nil
local save_count = 0
local next_handle = 1
local running_outputs = {}

local function parse_published_outputs(payload)
    local outputs = {}

    for item in string.gmatch(string.match(payload, '"outputs":(%b[])') or '', '%b{}') do
        outputs[#outputs + 1] = {
            id = string.match(item, '"id":"(%x+)"'),
            targetId = string.match(item, '"targetId":"([^"]+)"'),
        }
    end

    return to_fake_data({outputs = fake_array(outputs)})
end

local fake_libobs = with_fake_obs_data({
    obs_data_create_from_json = parse_published_outputs,
    obs_data_create_from_json_file = function() return saved_targets end,
    bfree = function() end,
})

local fake_frontend = {
    obs_frontend_get_current_profile_path = function() return to_fake_data(profile_directory) end,
}

local real_ffi_load = ffi.load

local function create_multi_rtmp_targets()
    ffi.load = function(name, ...)
        if name == 'obs' then
            return fake_libobs
        end

        if name == 'obs-frontend-api' then
            return fake_frontend
        end

        return real_ffi_load(name, ...)
    end

    local multi_rtmp_targets = MultiRtmpTargets.new()

    ffi.load = real_ffi_load

    return multi_rtmp_targets
end

local function create_target(id, host)
    return {
        id = id,
        name = id,
        enabled = true,
        ['service-param'] = {
            server = 'rtmp://' .. host .. '.example.com/app',
            key = 'key_of_' .. id,
        },
    }
end

local function save(targets)
    save_count = save_count + 1
    saved_targets = to_fake_data({targets = fake_array(targets)})
    text_file.write(config_path, string.rep(' ', save_count))
end

local function start(target)
    local service = target['service-param']

    local output = {
        handle = next_handle,
        name = consts.MULTI_RTMP_OUTPUT_NAME,
        server = service.server,
        id = fingerprint:compute({
            service.server,
            service.key,
            '',
        }),
        key_id = fingerprint:compute_key(service.key, ''),
        is_active = true,
        total_bytes = 1,
        dropped = 0,
        total_frames = 1,
        duration_ms = 1,
        congestion = 0,
        is_reconnecting = false,
    }

    next_handle = next_handle + 1

    return output
end

local fake_stream_outputs = {
    read = function()
        local outputs = {}

        for output_index, output in ipairs(running_outputs) do
            outputs[output_index] = setmetatable({}, {__index = output})
        end

        return outputs, 1
    end,
    read_main_key_id = function() return nil end,
}

local sources = {
    stream_outputs = fake_stream_outputs,
    multi_rtmp_targets = create_multi_rtmp_targets(),
}

local function publish_owners()
    publisher.publish(sources)

    local payload = store[parameter_path]
    local owners = {}

    for item in string.gmatch(string.match(payload, '"outputs":(%b[])'), '%b{}') do
        local state = string.find(item, '"isActive":true', 1, true) and 'live' or 'off'

        owners[#owners + 1] = (string.match(item, '"targetId":"([^"]+)"') or 'nil') .. ':' .. state
    end

    return table.concat(owners, ','), string.match(payload, '"configuredTargets":(%b[])')
end

text_file.ensure_directory(profile_directory)

local first = create_target('first', 'live')
local second = create_target('second', 'video')

save({first, second})
publish_owners()

running_outputs = {start(first), start(second)}
record('started', publish_owners())

first['service-param'].server = 'rtmp://live.example.com/app?bandwidthtest=true'
save({first, second})
record('addressChanged', publish_owners())

first['service-param'].server = 'rtmp://other.example.com/app'
first['service-param'].key = 'other_key'
save({first, second})
record('keyChanged', publish_owners())

sources.multi_rtmp_targets:close()
sources.multi_rtmp_targets = create_multi_rtmp_targets()
record('reloaded', publish_owners())

running_outputs = {running_outputs[2], start(first)}
record('restarted', publish_owners())

first.enabled = false
save({first, second})
record('disabledStopping', publish_owners())

running_outputs[2].is_active = false

local stopped_owners, configured_targets = publish_owners()

record('disabledStopped', stopped_owners)
record('configuredWithoutDisabled', string.match(configured_targets, '^%[{[^{}]-"targetId":"(%w+)"[^{}]-}%]$'))

first.enabled = true
running_outputs = {start(first), start(second)}
save({first, second})
publish_owners()
first['service-param'], second['service-param'] = second['service-param'], first['service-param']
save({first, second})
record('swapped', publish_owners())

first['service-param'] = second['service-param']
save({first, second})
running_outputs = {start(first), start(second)}
record('twins', publish_owners())

running_outputs = {}
first = create_target('first', 'early')
save({first, second})
publish_owners()
running_outputs = {start(first)}
first['service-param'] = create_target('late', 'late')['service-param']
save({first, second})
record('startedAndChanged', publish_owners())

running_outputs[1].name = 'other-output'
running_outputs[1].handle = next_handle
record('otherPlugin', publish_owners())

running_outputs = {start(first)}
save({create_target('third', 'third'), create_target('fourth', 'fourth')})
publisher.clear()
sources.multi_rtmp_targets:handle_profile_change()
record('otherProfile', publish_owners())

sources.multi_rtmp_targets:close()
fingerprint:close()
script_unload()

return table.concat(results, '\n')
