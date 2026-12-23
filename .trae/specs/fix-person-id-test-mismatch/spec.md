# 修复人员信息测试断言不一致 Spec

## Why

`test.py` 中 `person["id_card"]` 为 `44030519900101001X`，而 `test_person` 断言写的却是 `44030419900101001X`（第 7 位数字不同），导致 pytest 直接抛 `AssertionError`，测试无法通过。

## What Changes

- 统一示例数据与测试断言中的身份证号取值，使 `test_person` 通过。
- 不改动 `person` 的字典结构、字段命名与 `__main__` 打印逻辑。
- 不引入额外的身份证号校验逻辑（不在本次范围）。

## Impact

- Affected specs: 人员信息示例（示例数据与单元测试的一致性）
- Affected code: `/workspace/test.py`

## ADDED Requirements

### Requirement: 示例数据与测试断言一致

系统 SHALL 保证 `person["id_card"]` 与 `test_person` 中用于比对的身份证号字面量完全一致。

#### Scenario: 运行 pytest 通过

- **WHEN** 执行 `python -m pytest /workspace/test.py -v`
- **THEN** 1 个测试通过，不再出现 `AssertionError`

#### Scenario: 直接运行脚本正常

- **WHEN** 执行 `python /workspace/test.py`
- **THEN** 正常打印姓名、电话、身份证号码三行信息，退出码为 0

## MODIFIED Requirements

### Requirement: 身份证号取值来源

以 `person` 字典中的值为准（`44030519900101001X`），`test_person` 的断言对齐该值，避免同一个身份证号在两处出现互相矛盾的字面量。

**说明**：若业务上 `44030419900101001X` 才是正确值，则应反向修改 `person["id_card"]`；两种方向都需保持单一事实来源，本次默认采用改动最小的方向（只改断言）。

## REMOVED Requirements

无。