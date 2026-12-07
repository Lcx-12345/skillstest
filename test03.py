def quick_sort(arr):
    # 当数组长度小于等于1时直接返回，无需排序
    if len(arr) <= 1:
        return arr
    
    # 选择中间元素作为基准值
    pivot = arr[len(arr) // 2]
    
    # 划分三个区域：小于基准、等于基准、大于基准
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    # 递归排序左右部分后合并结果
    return quick_sort(left) + middle + quick_sort(right)
def quick01(arr):
    if len(arr)<=1:
        return arr

    # 取首元素作为基准值（与 quick_sort 的中间元素取法区分）
    pivot = arr[0]

    # 遍历剩余元素，原地划分为小于/大于基准两部分
    left = [x for x in arr[1:] if x <= pivot]
    right = [x for x in arr[1:] if x > pivot]

    # 递归排序左右部分后拼接
    return quick01(left) + [pivot] + quick01(right)


if __name__ == "__main__":
    data = [3, 6, 1, 8, 2, 9, 4, 7, 5]
    print("quick_sort:", quick_sort(data))
    print("quick01:   ", quick01(data))
    assert quick_sort(data) == sorted(data) == quick01(data)
    print("两个排序函数结果一致，验证通过")