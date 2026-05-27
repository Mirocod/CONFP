# CONFP - Config ONe Function Parse
=============================

Конфиг для программы без зависимостей в одну функцию на один экран.
Поддерживает различные типы и любой уровень вложенности.

Быстрый старт python (tutorial.py)
-----------

Пример:

        import CONFP
        
        def Test():
            test_config = '''
                param1 = 1.0.0
                param2 = /home/user
                param3 = {
                    x:30; y:40;
                    param4 = {
                        param5 = 2.5
                    }
                }
            '''
            p = CONFP.CONFP_Parse(test_config);
            param1 = p.get("param1")
            param2 = p.get("param2")
            param3 = p.get("param3")
            p3 = CONFP.CONFP_Parse(param3);
            x = p3.get("x")
            y = p3.get("y")
            param4 = p3.get("param4")
            p4 = CONFP.CONFP_Parse(param4);
            param5 = p4.get("param5")
        
            assert param1 == "1.0.0", param1
            assert param2 == "/home/user", param2
            assert x == "30", x
            assert y == "40", y
            assert param5 == "2.5", param5
        
        Test()
        

