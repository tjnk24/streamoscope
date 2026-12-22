local json = require('streamoscope-bridge.utils.json')
local targets = require('streamoscope-bridge.outputs.targets')

local not_a_number = 0 / 0
local current_congestion = not_a_number

local fake_libobs = {
    obs_enum_outputs = function(visit)
        visit(nil, nil)
    end,
    obs_output_get_name = function()
        return to_text('multi-output')
    end,
    obs_output_get_service = function()
        return {}
    end,
    obs_service_get_connect_info = function()
        return to_text('rtmp://live.example.com/app')
    end,
    obs_service_get_settings = function()
        return nil
    end,
    obs_output_active = function()
        return false
    end,
    obs_output_get_total_bytes = function()
        return 0
    end,
    obs_output_get_frames_dropped = function()
        return 0
    end,
    obs_output_get_total_frames = function()
        return 0
    end,
    obs_output_get_congestion = function()
        return current_congestion
    end,
    obs_output_reconnecting = function()
        return false
    end,
    obs_output_video = function()
        return nil
    end,
    os_gettime_ns = function()
        return 0
    end,
}

local real_ffi_load = ffi.load

ffi.load = function(name, ...)
    if name == 'obs' then
        return fake_libobs
    end

    return real_ffi_load(name, ...)
end

package.loaded['streamoscope-bridge.outputs.stream_outputs'] = nil

local StreamOutputs = require('streamoscope-bridge.outputs.stream_outputs')
local stream_outputs = StreamOutputs.new()

ffi.load = real_ffi_load

local function read_congestion()
    return json.encode(targets.read(stream_outputs)[1].stats.congestion)
end

record('connecting', read_congestion())

current_congestion = 0.25

record('streaming', read_congestion())
record('unwritableNumbers', json.encode({
    not_a_number,
    math.huge,
    -math.huge,
    0.5,
}))

stream_outputs:close()
script_unload()

return table.concat(results, '\n')
