def test():
    """基础运算测试：用 a=1、b=2 验证各类运算符的计算结果。"""
    a = 1  # 被操作数 a
    b = 2  # 操作数 b
    assert a + b == 3  # 加法：1 + 2 = 3
    assert a - b == -1  # 减法：1 - 2 = -1
    assert a * b == 2  # 乘法：1 * 2 = 2
    assert a / b == 0.5  # 真除法：1 / 2 = 0.5
    assert a // b == 0  # 整除（向下取整）：1 // 2 = 0
    assert a % b == 1  # 取余：1 % 2 = 1
    assert a ** b == 1  # 幂运算：1 ** 2 = 1
    # 注意：以下均为链式比较，会被解析成 "A 比较 B 且 B 比较 False/True"，
    # 例如 a > b == False 实际等价于 (a > b) and (b == False)，恒为 False，断言必然失败。
    assert a > b == False  # 本意是 a > b，应写成 assert a > b is False
    assert a < b == True  # 本意是 a < b，应写成 assert a < b
    assert a >= b == False  # 本意是 a >= b，应写成 assert a >= b is False
    assert a <= b == True  # 本意是 a <= b，应写成 assert a <= b
    assert a == b == False  # 本意是 a == b，应写成 assert a == b is False
    assert a != b == True  # 本意是 a != b，应写成 assert a != b
