local consts = require('streamoscope-bridge.consts')
local gpu_names = require('streamoscope-bridge.hardware.gpu_names')
local json = require('streamoscope-bridge.utils.json')
local percent = require('streamoscope-bridge.utils.percent')
local PdhQuery = require('streamoscope-bridge.utils.windows.pdh_query')

local Gpu = {}

Gpu.__index = Gpu

local function read_adapter_loads(self)
    local engine_loads = {}

    for _position, item in ipairs(self.query:read_array('engine')) do
        local adapter, engine, engine_type = string.match(item.name, consts.GPU_ENGINE_COUNTER_PATTERN)

        if adapter ~= nil then
            local key = adapter .. '|' .. engine
            local load = engine_loads[key] or {
                adapter = adapter,
                engine_type = engine_type,
                value = 0,
            }

            load.value = load.value + item.value
            engine_loads[key] = load
        end
    end

    local adapters = {}

    for _key, load in pairs(engine_loads) do
        local adapter = adapters[load.adapter] or {
            usage = 0,
            encoder = 0,
            dedicated = 0,
            shared = 0,
        }

        adapter.usage = math.max(adapter.usage, load.value)

        if string.find(load.engine_type, consts.GPU_ENCODE_ENGINE_TYPE) or string.find(load.engine_type, consts.GPU_CODEC_ENGINE_TYPE) then
            adapter.encoder = math.max(adapter.encoder, load.value)
        end

        adapters[load.adapter] = adapter
    end

    return adapters
end

local function read_adapter_memory(self, adapters, field)
    for _position, item in ipairs(self.query:read_array(field)) do
        local adapter = adapters[string.match(item.name, consts.GPU_ADAPTER_COUNTER_PATTERN)]

        if adapter ~= nil then
            adapter[field] = item.value
        end
    end
end

local function find_busiest_adapter(self, adapters)
    local busiest = nil

    for key, adapter in pairs(adapters) do
        adapter.name = self.adapter_names[string.lower(string.match(key, consts.GPU_ADAPTER_KEY_PATTERN))]

        if busiest == nil
            or adapter.usage > busiest.usage
            or (adapter.usage == busiest.usage and adapter.dedicated > busiest.dedicated) then
            busiest = adapter
        end
    end

    return busiest
end

local function read_sample(self)
    if not self.query:collect() then
        return nil
    end

    local adapters = read_adapter_loads(self)

    read_adapter_memory(self, adapters, 'dedicated')
    read_adapter_memory(self, adapters, 'shared')

    local busiest = find_busiest_adapter(self, adapters)

    if busiest == nil then
        return nil
    end

    local is_shared_memory = busiest.dedicated < consts.DEDICATED_MEMORY_MIN_BYTES

    return {
        name = busiest.name or json.null,
        usage = percent.round(busiest.usage),
        encoder = percent.round(busiest.encoder),
        memoryInBytes = math.floor(is_shared_memory and busiest.shared or busiest.dedicated),
        isSharedMemory = is_shared_memory,
    }
end

function Gpu.new()
    local self = setmetatable({
        adapter_names = {},
        query = PdhQuery.new(consts.GPU_COUNTER_PATHS),
    }, Gpu)

    if not self.query:is_open() then
        return self
    end

    local names_loaded, names = pcall(gpu_names.read)

    if names_loaded then
        self.adapter_names = names
    end

    return self
end

function Gpu:close()
    self.query:close()
end

function Gpu:sample()
    local now = os.time()

    if self.sampled_at == nil or now - self.sampled_at >= consts.GPU_SAMPLE_INTERVAL_SEC then
        self.sampled_at = now
        self.last_sample = read_sample(self)
    end

    return self.last_sample
end

return Gpu
