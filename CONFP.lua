--[[ 
Copyright © 2026 Алексей Безбородов. Contacts: <AlexeiBv+CONFP_lua@narod.ru>
License: Общественное достояние. Public domain: http://unlicense.org/
Original1 - https://github.com/Former/Python_simple/blob/main/CONFP.py
Original2 - https://github.com/Mirocod/CONFP

CONFP Конфиг для настроек в одну функцию (Config ONe Function Parse)
Позволяет парсить конфигурационный файлы любой сложности. Реализуется в одну функцию
]]

function CONFP_Parse(a_StrToParse)
    pc_guard_char = {'\\'}
    pc_break_name = {'=', ':'}
    pc_break_value = {'\n', ';'}
    pc_start_complex_value = {'{'}
    pc_stop_complex_value = {'}'}
    
    pt_param_name = 0
    pt_param_value = 1
    pt_complex_value = 2

    function trim(s)
        return s:match( "^%s*(.-)%s*$" )
    end
    
    local function has_value (tab, val)
        for index, value in ipairs(tab) do
            if value == val then
                return true
            end
        end
        return false
    end


    result = {}
    function add_to_result(result, param_name, param_value)
        --print("param_name", param_name, param_value)
        param_name_trim = trim(param_name)
        param_value_trim = trim(param_value)
        if #param_name_trim == 0 and #param_value_trim == 0 then
            return
        end

        cur_value = result[param_name_trim]
        --print("cur_value1", cur_value)
        if cur_value then
            if type(cur_value) == "string" then
                cur_value = {cur_value}
            end
            cur_value[#cur_value + 1] = param_value_trim
        else
            cur_value = param_value_trim
        end
        result[param_name_trim] = cur_value
        --print("cur_value2", cur_value)
    end
    parse_type = pt_param_name
    cur_index = 1
    param_name = ""
    param_value = ""
    last_char = ''
    level_index = 0
    while (cur_index <= #a_StrToParse) do
        cur_char = a_StrToParse:sub(cur_index, cur_index)
        if parse_type == pt_param_name then
            if not has_value(pc_guard_char, last_char) and has_value(pc_break_name, cur_char) then
                parse_type = pt_param_value
            else
                param_name = param_name .. cur_char
            end
        elseif parse_type == pt_param_value then
            if not has_value(pc_guard_char, last_char) and has_value(pc_break_value, cur_char) then
                add_to_result(result, param_name, param_value)
                param_name = ""
                param_value = ""
                parse_type = pt_param_name
            elseif not has_value(pc_guard_char, last_char) and has_value(pc_start_complex_value, cur_char) then
                parse_type = pt_complex_value
            else
                param_value = param_value .. cur_char
            end
        elseif parse_type == pt_complex_value then
            if not has_value(pc_guard_char, last_char) and has_value(pc_stop_complex_value, cur_char) then
                if level_index == 0 then
                    parse_type = pt_param_value
                else
                    level_index = level_index - 1
                    param_value = param_value .. cur_char
                end
            elseif not has_value(pc_guard_char, last_char) and has_value(pc_start_complex_value, cur_char) then
                level_index = level_index + 1
                param_value = param_value .. cur_char
            else
                param_value = param_value .. cur_char
            end
        end
        last_char = cur_char
        cur_index = cur_index + 1
    end

    if #param_name ~= 0 or #param_value ~= 0 then
        add_to_result(result, param_name, param_value)
    end

    return result
end

function CONFP_GetValue(a_ParseResult, a_Key, a_DefaultValue)
    val = a_ParseResult[a_Key]
    if not val then
        return a_DefaultValue
    end
    return val
end

function CONFP_GetIntValue(a_ParseResult, a_Key, a_DefaultIntValue)
    val = a_ParseResult[a_Key]
    if not val then
        return a_DefaultIntValue
    end
    return val + 0
end

function CONFP_GetFloatValue(a_ParseResult, a_Key, a_DefaultFloatValue)
    val = a_ParseResult[a_Key]
    if not val then
        return a_DefaultFloatValue
    end
    return val + 0.0
end

function CONFP_GetArrayValue(a_ParseResult, a_Key, a_DefaultArrayValue)
    val = CONFP_GetValue(a_ParseResult, a_Key, a_DefaultArrayValue)
    if type(val) == "string" then
        return {val}
    end
    return val
end

function Test()
    conf0 = "val=1"
    conf1 = "val=1;"
    conf2 = conf1..conf1..conf1..conf1..conf1
    conf3 = [[ val1=1
    val2=2
    val3=Hello
    ]]
    conf4 = [[ val1 = 1
    val2 = 2
    val3 = Hello
    ]]
    conf5 = "val={1}"
    conf6 = "val={1};"
    conf7 = conf6..conf6..conf6..conf6..conf6
    conf8 = [[ val1=1
    val2=2
    val3={Hello}
    ]]
    conf9 = [[ val1 = 1
    val2 = 2
    val3 = {Hello}
    ]]
    conf10 = [[val={
    1
    }]]
    conf11 = [[val={
    1
    };]]
    conf12 = conf11..conf11..conf11..conf11..conf11
    conf13 = [[val={
    {1}
    }]]
    conf14 = [[val={
    {1}
    };]]
    conf15 = conf14..conf14..conf14..conf14..conf14
    --[[
    assert( {val="1"} == CONFP_Parse(conf0))
    assert( {val="1"} == CONFP_Parse(conf1))
    assert( {val={"1","1","1","1","1"}} == CONFP_Parse(conf2))
    assert( {val1="1", val2="2", val3="Hello"} == CONFP_Parse(conf3))
    assert( {val1="1", val2="2", val3="Hello"} == CONFP_Parse(conf4))
    assert( {val="1"} == CONFP_Parse(conf5))
    assert( {val="1"} == CONFP_Parse(conf6))
    assert( {val={"1","1","1","1","1"}} == CONFP_Parse(conf7))
    assert( {val1="1", val2="2", val3="Hello"} == CONFP_Parse(conf8))
    assert( {val1="1", val2="2", val3="Hello"} == CONFP_Parse(conf9))
    assert( {val="1"} == CONFP_Parse(conf10))
    assert( {val="1"} == CONFP_Parse(conf11))
    assert( {val={"1","1","1","1","1"}} == CONFP_Parse(conf12))
    assert( {val="{1}"} == CONFP_Parse(conf13))
    assert( {val="{1}"} == CONFP_Parse(conf14))
    assert( {"{1}"} == CONFP_GetArrayValue(CONFP_Parse(conf14), "val", {}))
    assert( {} == CONFP_GetArrayValue(CONFP_Parse(conf14), "val1", {}))

    assert( {val={"{1}","{1}","{1}","{1}","{1}"}} == CONFP_Parse(conf15))
    assert( {"{1}","{1}","{1}","{1}","{1}"} == CONFP_GetArrayValue(CONFP_Parse(conf15), "val", {}))
    ]]

    conf16 = [[
    ver=0.1.0
    data="test"
    complex1={
        name = test1;
        complex2 = {
            name = test2
        }
        complex2 = {
            name = test3;
        }
    }
    ]]
    assert( "0.1.0" == CONFP_Parse(conf16)["ver"])
    assert( '"test"' == CONFP_Parse(conf16)[("data")])
    assert( "test1" == CONFP_Parse(CONFP_Parse(conf16)["complex1"])[("name")])
    assert( "test2" == CONFP_Parse(CONFP_Parse(CONFP_Parse(conf16)["complex1"])["complex2"][1])["name"])
    assert( "test3" == CONFP_Parse(CONFP_Parse(CONFP_Parse(conf16)["complex1"])["complex2"][2])["name"])

    conf17 = [[
    ver=0.1.0
    int1=-50
    int2=123
    int3 = 0
    float1=-5.0
    float2=12.3
    float3 = .0
    complex1={
        int1=-50
        float1=-5.0
    }
    complex1={
        int1=-150
        float1 = .0
    }
    ]]
    parse17 = CONFP_Parse(conf17)
    assert( "0.1.0" == CONFP_GetValue(parse17, "ver", ""))
    assert( 10 == CONFP_GetIntValue(parse17, "int", 10))
    assert( -50 == CONFP_GetIntValue(parse17, "int1", 0))
    assert( 123 == CONFP_GetIntValue(parse17, "int2", 0))
    assert( 0 == CONFP_GetIntValue(parse17, "int3", 10))
    assert( 10.0 == CONFP_GetFloatValue(parse17, "float", 10.0))
    assert( -5.0 == CONFP_GetFloatValue(parse17, "float1", 0.0))
    assert( 12.3 == CONFP_GetFloatValue(parse17, "float2", 0.0))
    assert( 0.0 == CONFP_GetFloatValue(parse17, "float3", 10.0))
    parse17_complex = CONFP_GetValue(parse17, "complex1", {})
    --print("245", parse17_complex[2])--, parse17_complex[1])
    parse17_0 = CONFP_Parse(parse17_complex[1])
    parse17_1 = CONFP_Parse(parse17_complex[2])
    assert( -50 == CONFP_GetIntValue(parse17_0, "int1", 10))
    assert( -5.0 == CONFP_GetFloatValue(parse17_0, "float1", 10))
    assert( -150 == CONFP_GetIntValue(parse17_1, "int1", 10))
    assert( 0.0 == CONFP_GetFloatValue(parse17_1, "float1", 10))
end

Test()

