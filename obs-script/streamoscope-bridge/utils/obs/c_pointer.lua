local ffi = require('ffi')

local c_pointer = {}

function c_pointer.non_null(pointer)
    if pointer == nil then
        return nil
    end

    return pointer
end

function c_pointer.non_empty_text(pointer)
    if pointer ~= nil and pointer[0] ~= 0 then
        return pointer
    end

    return nil
end

function c_pointer.read_text(pointer)
    if pointer == nil then
        return nil
    end

    return ffi.string(pointer)
end

function c_pointer.read_non_empty_text(pointer)
    return c_pointer.read_text(c_pointer.non_empty_text(pointer))
end

return c_pointer
