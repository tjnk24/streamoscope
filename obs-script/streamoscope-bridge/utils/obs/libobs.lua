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

return libobs
