local ffi = require('ffi')

pcall(ffi.cdef, 'void Sleep(uint32_t milliseconds);')

local empty_text = ffi.new('char[1]')

local function to_text(value)
    return value ~= nil and ffi.new('char[?]', #value + 1, value) or nil
end

local function to_fake_data(value)
    if type(value) == 'string' then
        return to_text(value)
    end

    if type(value) ~= 'table' then
        return value
    end

    local converted = {}

    for field, field_value in pairs(value) do
        converted[field] = to_fake_data(field_value)
    end

    return setmetatable(converted, getmetatable(value))
end
