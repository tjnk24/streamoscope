local ffi = require('ffi')

local consts = require('streamoscope-bridge.consts')
local wide_string = require('streamoscope-bridge.utils.windows.wide_string')

local PdhQuery = {}

PdhQuery.__index = PdhQuery

pcall(ffi.cdef, [[
    typedef struct {
        uint32_t status;
        union {
            int32_t longValue;
            double doubleValue;
            int64_t largeValue;
            const char *ansiValue;
            const uint16_t *wideValue;
        };
    } StatsBridgeCounterValue;

    typedef struct {
        uint16_t *name;
        StatsBridgeCounterValue value;
    } StatsBridgeCounterItem;

    int32_t PdhOpenQueryW(const uint16_t *source, uintptr_t userData, void **query);
    int32_t PdhAddEnglishCounterW(void *query, const uint16_t *path, uintptr_t userData, void **counter);
    int32_t PdhCollectQueryData(void *query);
    int32_t PdhGetFormattedCounterValue(void *counter, uint32_t format, uint32_t *counterType, StatsBridgeCounterValue *value);
    int32_t PdhGetFormattedCounterArrayW(void *counter, uint32_t format, uint32_t *bufferSize, uint32_t *itemCount, StatsBridgeCounterItem *items);
    int32_t PdhCloseQuery(void *query);
]])

local function open(self, counter_paths)
    local query = ffi.new('void *[1]')

    if self.pdh.PdhOpenQueryW(nil, 0, query) ~= 0 then
        return
    end

    local counters = {}

    for key, path in pairs(counter_paths) do
        local counter = ffi.new('void *[1]')

        if self.pdh.PdhAddEnglishCounterW(query[0], wide_string.from_text(path), 0, counter) ~= 0 then
            self.pdh.PdhCloseQuery(query[0])

            return
        end

        counters[key] = counter
    end

    self.pdh.PdhCollectQueryData(query[0])

    self.query = query
    self.counters = counters
end

function PdhQuery.new(counter_paths)
    local self = setmetatable({}, PdhQuery)

    if ffi.os ~= 'Windows' then
        return self
    end

    local pdh_loaded, pdh = pcall(ffi.load, 'pdh')

    if not pdh_loaded then
        return self
    end

    self.pdh = pdh
    open(self, counter_paths)

    return self
end

function PdhQuery:is_open()
    return self.query ~= nil
end

function PdhQuery:collect()
    return self.query ~= nil and self.pdh.PdhCollectQueryData(self.query[0]) == 0
end

function PdhQuery:read_value(key)
    local value = ffi.new('StatsBridgeCounterValue')

    if self.pdh.PdhGetFormattedCounterValue(self.counters[key][0], consts.PDH_FORMAT_DOUBLE_UNCAPPED, nil, value) ~= 0 then
        return nil
    end

    if not consts.PDH_VALID_DATA_STATUSES[value.status] then
        return nil
    end

    return value.doubleValue
end

function PdhQuery:read_array(key)
    local counter = self.counters[key]
    local buffer_size = ffi.new('uint32_t[1]', 0)
    local item_count = ffi.new('uint32_t[1]', 0)

    if self.pdh.PdhGetFormattedCounterArrayW(counter[0], consts.PDH_FORMAT_DOUBLE_UNCAPPED, buffer_size, item_count, nil) ~= consts.PDH_MORE_DATA then
        return {}
    end

    local buffer = ffi.new('uint8_t[?]', buffer_size[0])
    local items = ffi.cast('StatsBridgeCounterItem *', buffer)

    if self.pdh.PdhGetFormattedCounterArrayW(counter[0], consts.PDH_FORMAT_DOUBLE_UNCAPPED, buffer_size, item_count, items) ~= 0 then
        return {}
    end

    local values = {}

    for position = 0, item_count[0] - 1 do
        local item = items[position]

        if consts.PDH_VALID_DATA_STATUSES[item.value.status] then
            values[#values + 1] = {
                name = wide_string.to_text(item.name),
                value = item.value.doubleValue,
            }
        end
    end

    return values
end

function PdhQuery:close()
    if self.query ~= nil then
        self.pdh.PdhCloseQuery(self.query[0])
    end

    self.query = nil
end

return PdhQuery
