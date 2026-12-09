def test_basic_operations():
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
    # 而不是 "A 比较 B 且 C 比较 True"。
    assert 1 < 2 <= 2  # 1 < 2 且 2 <= 2 = True
    assert 1 > 0 >= 0  # 1 > 0 且 0 >= 0 = True
    assert 1 != 2  # 1 != 2 = True
    assert not (1 == 1)  # not (1 == 1) = False
