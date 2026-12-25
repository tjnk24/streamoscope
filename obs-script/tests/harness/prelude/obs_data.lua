local fake_array_metatable = {}

local function fake_array(items)
    return setmetatable(items, fake_array_metatable)
end

local fake_obs_data = {
    obs_data_release = function() end,
    obs_data_get_array = function(data, name)
        local value = data[name]

        return getmetatable(value) == fake_array_metatable and value or nil
    end,
    obs_data_get_obj = function(data, name)
        local value = data[name]

        return type(value) == 'table' and getmetatable(value) ~= fake_array_metatable and value or nil
    end,
    obs_data_get_string = function(data, name)
        local value = data[name]

        return type(value) == 'cdata' and value or empty_text
    end,
    obs_data_get_bool = function(data, name) return data[name] == true end,
    obs_data_has_user_value = function(data, name) return data[name] ~= nil end,
    obs_data_array_count = function(array) return #array end,
    obs_data_array_item = function(array, item_index) return array[item_index + 1] end,
    obs_data_array_release = function() end,
}

local function with_fake_obs_data(functions)
    return setmetatable(functions, {__index = fake_obs_data})
end
