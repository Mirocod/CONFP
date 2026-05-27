/* 
Copyright © 2026 Алексей Безбородов. Contacts: <AlexeiBv+CONFP_js@narod.ru>
License: Общественное достояние. Public domain: http://unlicense.org/
Original1 - https://github.com/Former/Python_simple/blob/main/CONFP.py
Original2 - https://github.com/Mirocod/CONFP

CONFP Конфиг для настроек в одну функцию (Config ONe Function Parse)
Позволяет парсить конфигурационный файлы любой сложности. Реализуется в одну функцию
// CONFP Конфиг в одну функцию (Config ONe Function Parse)
*/

function CONFP_Parse(a_StrToParse) {
    const pc_guard_char = ['\\'];
    const pc_break_name = ['=', ':'];
    const pc_break_value = ['\n', ';'];
    const pc_start_complex_value = ['{'];
    const pc_stop_complex_value = ['}'];

    const pt_param_name = 0;
    const pt_param_value = 1;
    const pt_complex_value = 2;

    let result = {};

    function add_to_result(result, param_name, param_value) {
        const param_name_trim = param_name.trim();
        const param_value_trim = param_value.trim();
        if (param_name_trim.length === 0 && param_value_trim.length === 0) {
            return;
        }
        let cur_value = result[param_name_trim];
        if (cur_value) {
            if (typeof cur_value === 'string') {
                cur_value = [cur_value];
            }
            cur_value.push(param_value_trim);
        } else {
            cur_value = param_value_trim;
        }
        result[param_name_trim] = cur_value;
    }

    let parse_type = pt_param_name;
    let cur_index = 0;
    let param_name = "";
    let param_value = "";
    let last_char = '';
    let level_index = 0;

    while (cur_index < a_StrToParse.length) {
        const cur_char = a_StrToParse[cur_index];
        if (parse_type === pt_param_name) {
            if (!pc_guard_char.includes(last_char) && pc_break_name.includes(cur_char)) {
                parse_type = pt_param_value;
            } else {
                param_name += cur_char;
            }
        } else if (parse_type === pt_param_value) {
            if (!pc_guard_char.includes(last_char) && pc_break_value.includes(cur_char)) {
                add_to_result(result, param_name, param_value);
                param_name = "";
                param_value = "";
                parse_type = pt_param_name;
            } else if (!pc_guard_char.includes(last_char) && pc_start_complex_value.includes(cur_char)) {
                parse_type = pt_complex_value;
            } else {
                param_value += cur_char;
            }
        } else if (parse_type === pt_complex_value) {
            if (!pc_guard_char.includes(last_char) && pc_stop_complex_value.includes(cur_char)) {
                if (level_index === 0) {
                    parse_type = pt_param_value;
                } else {
                    level_index -= 1;
                    param_value += cur_char;
                }
            } else if (!pc_guard_char.includes(last_char) && pc_start_complex_value.includes(cur_char)) {
                level_index += 1;
                param_value += cur_char;
            } else {
                param_value += cur_char;
            }
        }
        last_char = cur_char;
        cur_index += 1;
    }

    if (param_name.length !== 0 || param_value.length !== 0) {
        add_to_result(result, param_name, param_value);
    }

    return result;
}

function CONFP_GetValue(a_ParseResult, a_Key, a_DefaultValue) {
    const val = a_ParseResult[a_Key];
    if (val === undefined) {
        return a_DefaultValue;
    }
    return val;
}

function CONFP_GetIntValue(a_ParseResult, a_Key, a_DefaultIntValue) {
    const val = a_ParseResult[a_Key];
    if (val === undefined) {
        return a_DefaultIntValue;
    }
    return parseInt(val, 10);
}

function CONFP_GetBoolValue(a_ParseResult, a_Key, a_DefaultIntValue) {
    const val = a_ParseResult[a_Key];
    if (val === undefined) {
        return a_DefaultIntValue;
    }
    return val=="true";
}

function CONFP_GetFloatValue(a_ParseResult, a_Key, a_DefaultFloatValue) {
    const val = a_ParseResult[a_Key];
    if (val === undefined) {
        return a_DefaultFloatValue;
    }
    return parseFloat(val);
}

function CONFP_GetArrayValue(a_ParseResult, a_Key, a_DefaultArrayValue) {
    const val = CONFP_GetValue(a_ParseResult, a_Key, a_DefaultArrayValue);
    if (typeof val === 'string') {
        return [val];
    }
    return val;
}

function TestCONFP() {
    const conf0 = "val=1";
    const conf1 = "val=1;";
    const conf2 = conf1.repeat(5);
    const conf3 = ` val1=1
    val2=2
    val3=Hello
    `;
    const conf4 = ` val1 = 1
    val2 = 2
    val3 = Hello
    `;
    const conf5 = "val={1}";
    const conf6 = "val={1};";
    const conf7 = conf6.repeat(5);
    const conf8 = ` val1=1
    val2=2
    val3={Hello}
    `;
    const conf9 = ` val1 = 1
    val2 = 2
    val3 = {Hello}
    `;
    const conf10 = `val={
    1
    }`;
    const conf11 = `val={
    1
    };`;
    const conf12 = conf11.repeat(5);
    const conf13 = `val={
    {1}
    }`;
    const conf14 = `val={
    {1}
    };`;
    const conf15 = conf14.repeat(5);

    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf0)));
    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf1)));
    console.assert(JSON.stringify({"val":Array(5).fill("1")}) === JSON.stringify(CONFP_Parse(conf2)));
    console.assert(JSON.stringify({"val1":"1", "val2":"2", "val3":"Hello"}) === JSON.stringify(CONFP_Parse(conf3)));
    console.assert(JSON.stringify({"val1":"1", "val2":"2", "val3":"Hello"}) === JSON.stringify(CONFP_Parse(conf4)));
    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf5)));
    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf6)));
    console.assert(JSON.stringify({"val":Array(5).fill("1")}) === JSON.stringify(CONFP_Parse(conf7)));
    console.assert(JSON.stringify({"val1":"1", "val2":"2", "val3":"Hello"}) === JSON.stringify(CONFP_Parse(conf8)));
    console.assert(JSON.stringify({"val1":"1", "val2":"2", "val3":"Hello"}) === JSON.stringify(CONFP_Parse(conf9)));
    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf10)));
    console.assert(JSON.stringify({"val":"1"}) === JSON.stringify(CONFP_Parse(conf11)));
    console.assert(JSON.stringify({"val":Array(5).fill("1")}) === JSON.stringify(CONFP_Parse(conf12)));
    console.assert(JSON.stringify({"val":"{1}"}) === JSON.stringify(CONFP_Parse(conf13)));
    console.assert(JSON.stringify({"val":"{1}"}) === JSON.stringify(CONFP_Parse(conf14)));
    console.assert(JSON.stringify(["{1}"]) === JSON.stringify(CONFP_GetArrayValue(CONFP_Parse(conf14), "val", [])));
    console.assert(JSON.stringify([]) === JSON.stringify(CONFP_GetArrayValue(CONFP_Parse(conf14), "val1", [])));

    console.assert(JSON.stringify({"val":Array(5).fill("{1}")}) === JSON.stringify(CONFP_Parse(conf15)));
    console.assert(JSON.stringify(Array(5).fill("{1}")) === JSON.stringify(CONFP_GetArrayValue(CONFP_Parse(conf15), "val", [])));

    const conf16 = `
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
    `;
    console.assert("0.1.0" === CONFP_Parse(conf16).ver);
    console.assert('"test"' === CONFP_Parse(conf16).data);
    console.assert("test1" === CONFP_Parse(CONFP_Parse(conf16).complex1).name);
    console.assert("test2" === CONFP_Parse(CONFP_Parse(CONFP_Parse(conf16).complex1).complex2[0]).name);
    console.assert("test3" === CONFP_Parse(CONFP_Parse(CONFP_Parse(conf16).complex1).complex2[1]).name);

    const conf17 = `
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
    `;
    const parse17 = CONFP_Parse(conf17);
    console.assert("0.1.0" === CONFP_GetValue(parse17, "ver", ""));
    console.assert(10 === CONFP_GetIntValue(parse17, "int", 10));
    console.assert(-50 === CONFP_GetIntValue(parse17, "int1", 0));
    console.assert(123 === CONFP_GetIntValue(parse17, "int2", 0));
    console.assert(0 === CONFP_GetIntValue(parse17, "int3", 10));
    console.assert(10.0 === CONFP_GetFloatValue(parse17, "float", 10.0));
    console.assert(-5.0 === CONFP_GetFloatValue(parse17, "float1", 0.0));
    console.assert(12.3 === CONFP_GetFloatValue(parse17, "float2", 0.0));
    console.assert(0.0 === CONFP_GetFloatValue(parse17, "float3", 10.0));
    const parse17_complex = CONFP_GetValue(parse17, "complex1", []);
    const parse17_0 = CONFP_Parse(parse17_complex[0]);
    const parse17_1 = CONFP_Parse(parse17_complex[1]);
    console.assert(-50 === CONFP_GetIntValue(parse17_0, "int1", 10));
    console.assert(-5.0 === CONFP_GetFloatValue(parse17_0, "float1", 10));
    console.assert(-150 === CONFP_GetIntValue(parse17_1, "int1", 10));
    console.assert(0.0 === CONFP_GetFloatValue(parse17_1, "float1", 10));
    console.log('TestCONFP finish')
}
