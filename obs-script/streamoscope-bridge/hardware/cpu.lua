local consts = require('streamoscope-bridge.consts')
local percent = require('streamoscope-bridge.utils.percent')
local PdhQuery = require('streamoscope-bridge.utils.windows.pdh_query')

local Cpu = {}

Cpu.__index = Cpu

function Cpu.new()
    return setmetatable({
        query = PdhQuery.new(consts.CPU_COUNTER_PATHS),
    }, Cpu)
end

function Cpu:close()
    self.query:close()
end

function Cpu:sample()
    if not self.query:collect() then
        return nil
    end

    local usage = self.query:read_value('usage')

    if usage == nil then
        return nil
    end

    return {
        usage = percent.round(usage),
    }
end

return Cpu
