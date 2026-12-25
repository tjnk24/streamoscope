local ffi = require('ffi')

local c_pointer = require('streamoscope-bridge.utils.obs.c_pointer')

local libobs = {}

function libobs.declare(declarations)
    for _index, declaration in ipairs(declarations) do
        pcall(ffi.cdef, declaration)
    end
end

libobs.declare({
    'const char *obs_data_get_string(void *data, const char *name);',
    'void *obs_data_get_array(void *data, const char *name);',
    'size_t obs_data_array_count(void *array);',
    'void *obs_data_array_item(void *array, size_t index);',
    'void obs_data_array_release(void *array);',
    'void obs_data_release(void *data);',
    'char *obs_frontend_get_current_profile_path(void);',
    'void bfree(void *pointer);',
})

function libobs.load()
    local library_loaded, library = pcall(ffi.load, 'obs')
    local frontend_loaded, frontend = pcall(ffi.load, 'obs-frontend-api')

    return library_loaded and library or nil, frontend_loaded and frontend or nil
end

function libobs.take_text(library, pointer)
    local text = c_pointer.read_text(pointer)

    if text ~= nil then
        library.bfree(pointer)
    end

    return text
end

function libobs.each_item(library, data, name, visit)
    local array = library.obs_data_get_array(data, name)

    if array == nil then
        return false
    end

    for item_index = 0, tonumber(library.obs_data_array_count(array)) - 1 do
        local item = library.obs_data_array_item(array, item_index)

        if item ~= nil then
            pcall(visit, item)
            library.obs_data_release(item)
        end
    end

    library.obs_data_array_release(array)

    return true
end

return libobs
