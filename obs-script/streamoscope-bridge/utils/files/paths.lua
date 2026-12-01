local consts = require('streamoscope-bridge.consts')
local environment = require('streamoscope-bridge.utils.windows.environment')

local paths = {}

function paths.data_directory()
    local local_app_data = environment.get('LOCALAPPDATA')

    return local_app_data ~= nil and (local_app_data .. '\\' .. consts.UPDATE_DATA_DIRECTORY) or nil
end

function paths.install_path(relative_path)
    return (string.gsub(script_path() .. '/' .. relative_path, '/', '\\'))
end

return paths
