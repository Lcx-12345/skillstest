# Tasks

- [ ] Task 1: 统一身份证号取值，修复失败的单元测试
  - [ ] SubTask 1.1: 将 `test.py` 第 19 行断言中的 `44030419900101001X` 改为与 `person["id_card"]` 一致的 `44030519900101001X`
  - [ ] SubTask 1.2: 运行 `python /workspace/test.py`，确认三行信息正常输出、退出码为 0
- [ ] Task 2: 运行测试验证并回归确认
  - [ ] SubTask 2.1: 运行 `python -m pytest /workspace/test.py -v`，确认结果为 1 passed
  - [ ] SubTask 2.2: 检查文件中无其他遗留的矛盾字面量

# Task Dependencies

- Task 2 depends on Task 1