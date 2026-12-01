local results = {}

local function record(name, value)
    results[#results + 1] = name .. '=' .. tostring(value)
end
