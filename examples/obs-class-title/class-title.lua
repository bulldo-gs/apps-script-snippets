-- Copyright 2026 bulldo.gs. Distributed under the MIT license.
local obs = obslua
local path, target, selected = "", "", ""
local rows, by_id, feedback = {}, {}, "Choose a rundown and press Reload."

-- Google Sheets quotes commas, double quotes and multiline fields on CSV export.
local function read_csv(raw)
    raw = raw:gsub("^\239\187\191", ""):gsub("\r\n", "\n")
    local records, row, value = {}, {}, {}
    local state, i = "plain", 1
    while i <= #raw do
        local c = raw:sub(i, i)
        if state == "quoted" then
            if c == '"' then
                if raw:sub(i + 1, i + 1) == '"' then
                    value[#value + 1] = '"'
                    i = i + 1
                else
                    state = "closed"
                end
            else
                value[#value + 1] = c
            end
        elseif c == "," or c == "\n" or c == "\r" then
            row[#row + 1] = table.concat(value)
            value, state = {}, "plain"
            if c ~= "," then
                if #row > 1 or row[1] ~= "" then records[#records + 1] = row end
                row = {}
            end
        elseif c == '"' and #value == 0 and state == "plain" then
            state = "quoted"
        elseif c == '"' or state == "closed" then
            return nil, "Unexpected character beside a CSV quote."
        else
            value[#value + 1] = c
        end
        i = i + 1
    end
    if state == "quoted" then return nil, "An opening quote has no closing quote." end
    if #row > 0 or #value > 0 or state == "closed" then
        row[#row + 1] = table.concat(value)
        records[#records + 1] = row
    end
    return records
end

local function read_schedule()
    local file = io.open(path, "rb")
    if not file then return nil, "Choose a readable CSV file." end
    local raw = file:read("*a")
    file:close()
    local records, problem = read_csv(raw)
    if not records then return nil, problem end
    local header = records[1] or {}
    local columns = {}
    for i, key in ipairs(header) do
        if columns[key] then return nil, "CSV headers must be unique." end
        columns[key] = i
    end
    if not columns.class_id or not columns.public_title then
        return nil, "Use the headers class_id and public_title."
    end
    local ordered, indexed = {}, {}
    for i = 2, #records do
        local r = records[i]
        local id = r[columns.class_id] or ""
        local title = (r[columns.public_title] or ""):gsub("%c", " "):match("^%s*(.-)%s*$")
        if #r ~= #header or not id:match("^[%w_%-]+$") or title == "" or indexed[id] then
            return nil, "Check CSV record " .. i .. " for a duplicate ID, empty title or missing column."
        end
        ordered[#ordered + 1] = id
        indexed[id] = title
    end
    if #ordered == 0 then return nil, "The schedule contains no classes." end
    return ordered, indexed
end

local function refresh_cues(props)
    local cues = obs.obs_properties_get(props, "class_id")
    obs.obs_property_list_clear(cues)
    obs.obs_property_list_add_string(cues, "Choose a class", "")
    for _, id in ipairs(rows) do obs.obs_property_list_add_string(cues, id .. " | " .. by_id[id], id) end
end

local function refresh_status(props)
    obs.obs_property_set_description(obs.obs_properties_get(props, "status"), feedback)
    return true
end

local function reload(props)
    local ordered, result = read_schedule()
    if ordered then
        rows, by_id = ordered, result
        feedback = #rows .. " classes loaded. Pick a cue and press Take when ready."
    else
        rows, by_id, feedback = {}, {}, result .. " The current program title is held."
    end
    refresh_cues(props)
    return refresh_status(props)
end

local function is_text(source)
    local id = obs.obs_source_get_unversioned_id(source)
    return id == "text_ft2_source" or id == "text_gdiplus"
end

local function take(props)
    local title = by_id[selected]
    if not title then feedback = "Choose a valid class from the loaded rundown."; return refresh_status(props) end
    local source = obs.obs_get_source_by_name(target)
    if not source then feedback = "Choose the dedicated rehearsal text source."; return refresh_status(props) end
    local settings = obs.obs_source_get_settings(source)
    if is_text(source) and not obs.obs_data_get_bool(settings, "from_file")
                       and not obs.obs_data_get_bool(settings, "read_from_file") then
        obs.obs_data_set_string(settings, "text", title)
        obs.obs_source_update(source, settings)
        feedback = "Took " .. selected .. ". Program title: " .. title
    else
        feedback = "Choose a manual text source. The program title is held."
    end
    obs.obs_data_release(settings)
    obs.obs_source_release(source)
    return refresh_status(props)
end

function script_description()
    return "A local horse-show title desk. Loading a schedule or selecting a cue leaves program alone. Take sends only public_title to your chosen text source."
end

function script_properties()
    local props = obs.obs_properties_create()
    local list = obs.obs_properties_add_list(props, "target", "Program text source", obs.OBS_COMBO_TYPE_LIST, obs.OBS_COMBO_FORMAT_STRING)
    obs.obs_property_list_add_string(list, "Choose a text source", "")
    local sources = obs.obs_enum_sources()
    if sources then
        for _, src in ipairs(sources) do
            if is_text(src) then
                local n = obs.obs_source_get_name(src)
                obs.obs_property_list_add_string(list, n, n)
            end
        end
        obs.source_list_release(sources)
    end
    obs.obs_properties_add_path(props, "path", "Local rundown CSV", obs.OBS_PATH_FILE, "CSV (*.csv)", nil)
    obs.obs_properties_add_button(props, "reload", "Reload rundown (hold program)", reload)
    obs.obs_properties_add_list(props, "class_id", "Preview class", obs.OBS_COMBO_TYPE_LIST, obs.OBS_COMBO_FORMAT_STRING)
    refresh_cues(props)
    obs.obs_properties_add_button(props, "take", "Take selected class to program", take)
    obs.obs_properties_add_text(props, "status", feedback, obs.OBS_TEXT_INFO)
    return props
end

function script_update(s)
    target = obs.obs_data_get_string(s, "target")
    selected = obs.obs_data_get_string(s, "class_id")
    local next_path = obs.obs_data_get_string(s, "path")
    if path ~= next_path then
        path, rows, by_id = next_path, {}, {}
        feedback = "Press Reload to load this schedule."
    end
end
