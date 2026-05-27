/* 
Copyright © 2026 Алексей Безбородов. Contacts: <AlexeiBv+CONFP_java@narod.ru>
License: Общественное достояние. Public domain: http://unlicense.org/
Original1 - https://github.com/Former/Python_simple/blob/main/CONFP.py
Original2 - https://github.com/Mirocod/CONFP

CONFP Конфиг для настроек в одну функцию (Config ONe Function Parse)
Позволяет парсить конфигурационный файлы любой сложности. Реализуется в одну функцию
// CONFP Конфиг в одну функцию (Config ONe Function Parse)
*/

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public class CONFP
{
    static class CONFP_Item {
        String name;
        String value;
        CONFP_Item(String a_Name, String a_Value)
        {
            name = a_Name;
            value = a_Value;
        }
    }

    public static class ParserConf {
        static final char pc_break1_name = '=';
        static final char pc_break2_name = ':';
        static final char pc_break1_value = ';';
        static final char pc_break2_value = '\n';
        static final char pc_start_complex_value = '{';
        static final char pc_stop_complex_value = '}';
        static final char pc_guard_char = '\\';
    }

    public static CONFP_Item[] CONFP_Parse(String a_StrToParse)
    {
        class ParseType
        {
            static final int pt_param_name = 0;
            static final int pt_param_value = 1;
            static final int pt_complex_value = 2;
        }

        List<CONFP_Item> result = new ArrayList<CONFP_Item>();
        int parse_type = ParseType.pt_param_name;
        int cur_index = 0;
        StringBuilder param_name = new StringBuilder();
        StringBuilder param_value = new StringBuilder();
        char last_char = 0;
        int level_index = 0;
        while (cur_index < a_StrToParse.length())
        {
            char cur_char = a_StrToParse.charAt(cur_index);
            switch (parse_type) {
                case ParseType.pt_param_name:
                    if ( (last_char != ParserConf.pc_guard_char) &&
                            (cur_char == ParserConf.pc_break1_name ||
                                    cur_char == ParserConf.pc_break2_name) )
                        parse_type = ParseType.pt_param_value;
                    else
                        param_name.append(cur_char);
                    break;
                case ParseType.pt_param_value:
                    if ( (last_char != ParserConf.pc_guard_char) &&
                            (cur_char == ParserConf.pc_break1_value ||
                                    cur_char == ParserConf.pc_break2_value) ) {
                        result.add(new CONFP_Item(param_name.toString().trim(),
                                param_value.toString().trim()));
                        param_name = new StringBuilder();
                        param_value = new StringBuilder();
                        parse_type = ParseType.pt_param_name;
                    } else if ( (last_char != ParserConf.pc_guard_char) &&
                            (cur_char == ParserConf.pc_start_complex_value) ) {
                        parse_type = ParseType.pt_complex_value;
                    } else
                        param_value.append(cur_char);
                    break;
                case ParseType.pt_complex_value:
                    if ( (last_char != ParserConf.pc_guard_char) &&
                            (cur_char == ParserConf.pc_stop_complex_value) ) {
                        if (level_index == 0) {
                            parse_type = ParseType.pt_param_value;
                        }
                        else {
                            level_index--;
                            param_value.append(cur_char);
                        }
                    } else if ( (last_char != ParserConf.pc_guard_char) &&
                            (cur_char == ParserConf.pc_start_complex_value) ) {
                        level_index++;
                        param_value.append(cur_char);
                    } else
                        param_value.append(cur_char);
                    break;
                default:
                    throw new IllegalStateException("Unexpected value: " + parse_type + " at index: " + cur_index);
            }
            last_char = cur_char;
            cur_index++;
        }
        if (param_name.length() != 0 || param_value.length() != 0) {
            result.add(new CONFP_Item(param_name.toString().trim(), param_value.toString().trim()));
        }
        CONFP_Item[] ret = new CONFP_Item[result.size()];
        result.toArray(ret);
        return ret;
    }

    public static String CONFP_GetValue(CONFP_Item[] a_Items, String a_Name, String a_DefaultValue){
        for (CONFP_Item item : a_Items) {
            if (Objects.equals(item.name, a_Name))
                return item.value;
        }
        return a_DefaultValue;
    }

    public static String[] CONFP_GetArrayValue(CONFP_Item[] a_Items, String a_Name){
        List<String> result = new ArrayList<String>();
        for (CONFP_Item item : a_Items) {
            if (Objects.equals(item.name, a_Name))
                result.add(item.value);
        }
        String[] ret = new String[result.size()];
        result.toArray(ret);
        return ret;
    }

    public static int CONFP_GetIntValue(CONFP_Item[] a_Items, String a_Name, int a_DefaultValue){
        String val = CONFP_GetValue(a_Items, a_Name, "");
        if (Objects.equals(val, ""))
            return a_DefaultValue;
        return Integer.parseInt(val);
    }

    public static double CONFP_GetFloatValue(CONFP_Item[] a_Items, String a_Name, double a_DefaultValue){
        String val = CONFP_GetValue(a_Items, a_Name, "");
        if (Objects.equals(val, ""))
            return a_DefaultValue;
        return Float.parseFloat(val);
    }
}
