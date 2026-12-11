def quick_sort(arr):
    """快速排序（非原地版本）。

    用新列表收集划分结果而非原地交换，实现更简洁；
    代价是每次递归额外占用 O(n) 空间。
    """
    # 长度 <= 1 天然有序，作为递归终止条件
    if len(arr) <= 1:
        return arr
    # 取中间元素为基准，避免输入已排序时退化成 O(n^2)
    pivot = arr[len(arr) // 2]
    # 三路划分：一次遍历完成分组，避免对 arr 反复扫描
    # 等于基准的元素单独收集，重复元素多时也能保持效率
    left, middle, right = [], [], []
    for x in arr:
        if x < pivot:
            left.append(x)
        elif x > pivot:
            right.append(x)
        else:
            middle.append(x)
    return quick_sort(left) + middle + quick_sort(right)


def test_quick_sort():
    # 一般乱序
    data = [3, 6, 1, 8, 2, 9, 4]
    assert quick_sort(data) == [1, 2, 3, 4, 6, 8, 9]
    # 已有序：验证中间取基准不会退化
    data = [1, 2, 3, 4, 5, 6, 7]
    assert quick_sort(data) == [1, 2, 3, 4, 5, 6, 7]
    # 逆序：基准选取的最坏输入场景之一
    data = [7, 6, 5, 4, 3, 2, 1]
    assert quick_sort(data) == [1, 2, 3, 4, 5, 6, 7]
    # 边界：单元素
    data = [1]
    assert quick_sort(data) == [1]
    # 边界：空列表
    data = []
    assert quick_sort(data) == []


if __name__ == "__main__":
    data = [3, 6, 1, 8, 2, 9, 4]
    print(quick_sort(data))
    
