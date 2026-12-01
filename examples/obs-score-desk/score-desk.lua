-- Copyright 2026 bulldo.gs. MIT license (see LICENSE).
local obs = obslua
local target, first, second = "", "", ""
local a_points, b_points, swapped = 0, 0, false

local function text_source(source)
    local id = obs.obs_source_get_unversioned_id(source)
    return id == "text_ft2_source" or id == "text_gdiplus"
end

local function render()
    if target == "" or first == "" or second == "" or first:lower() == second:lower() then return end
    local source = obs.obs_get_source_by_name(target)
    if not source then return end
    if text_source(source) then
        local settings = obs.obs_source_get_settings(source)
        if not obs.obs_data_get_bool(settings, "from_file") and not obs.obs_data_get_bool(settings, "read_from_file") then
            local left, lp, right, rp = first, a_points, second, b_points
            if swapped then left, lp, right, rp = second, b_points, first, a_points end
            local display = string.format("%s  %d   |   %d  %s", left, lp, rp, right)
            obs.obs_data_set_string(settings, "text", display)
            obs.obs_source_update(source, settings)
        end
        obs.obs_data_release(settings)
    end
    obs.obs_source_release(source)
end

local function name(value)
    return value:gsub("%c", " "):match("^%s*(.-)%s*$")
end

function script_description()
    return "Keep each score with its competitor as the broadcast sides switch. Choose a dedicated, manual-text source. Its text will be replaced. Give the two competitors different names."
end

function script_defaults(s)
    obs.obs_data_set_default_string(s, "player_a", "Orchid")
    obs.obs_data_set_default_string(s, "player_b", "Cedar")
    obs.obs_data_set_default_int(s, "points_a", 2)
    obs.obs_data_set_default_int(s, "points_b", 1)
end

function script_properties()
    local props = obs.obs_properties_create()
    local list = obs.obs_properties_add_list(props, "target", "Rehearsal text source", obs.OBS_COMBO_TYPE_LIST, obs.OBS_COMBO_FORMAT_STRING)
    obs.obs_property_list_add_string(list, "Choose a text source", "")
    local sources = obs.obs_enum_sources()
    if sources then
        for _, source in ipairs(sources) do
            if text_source(source) then
                local source_name = obs.obs_source_get_name(source)
                obs.obs_property_list_add_string(list, source_name, source_name)
            end
        end
        obs.source_list_release(sources)
    end
    obs.obs_properties_add_text(props, "player_a", "Competitor A", obs.OBS_TEXT_DEFAULT)
    obs.obs_properties_add_int(props, "points_a", "Points for A", 0, 99, 1)
    obs.obs_properties_add_text(props, "player_b", "Competitor B", obs.OBS_TEXT_DEFAULT)
    obs.obs_properties_add_int(props, "points_b", "Points for B", 0, 99, 1)
    obs.obs_properties_add_bool(props, "swapped", "Show competitor B on the left")
    return props
end

function script_update(s)
    target = obs.obs_data_get_string(s, "target")
    first, second = name(obs.obs_data_get_string(s, "player_a")), name(obs.obs_data_get_string(s, "player_b"))
    a_points, b_points = obs.obs_data_get_int(s, "points_a"), obs.obs_data_get_int(s, "points_b")
    swapped = obs.obs_data_get_bool(s, "swapped")
    render()
end

local function on_event(event)
    if event == obs.OBS_FRONTEND_EVENT_FINISHED_LOADING or event == obs.OBS_FRONTEND_EVENT_SCENE_COLLECTION_CHANGED then render() end
end

function script_load(s)
    obs.obs_frontend_add_event_callback(on_event)
end

function script_unload()
    obs.obs_frontend_remove_event_callback(on_event)
end
