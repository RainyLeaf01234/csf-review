---
id: M5-E07
module_id: M5
title: JAL与JALR的目标和返回地址
kind: example
origin_type: 教材原例
knowledge_point_ids: [M5-17]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "印刷244—245／PDF254—255"
  - file: "C10子例程.pdf"
    location: "PDF9、12"
answer_provenance: 教材原页给定指令、寄存器和结果；地址等式为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M5-E07 JAL与JALR的目标和返回地址

## JAL原例

JAL位于`x40000000`，26位偏移为`x00000084`。取指后的顺序地址为`x40000004`：

```text
R31 ← x40000004
PC  ← x40000004 + x00000084 = x40000088
```

## JALR原例

JALR位于`x40000000`，指令指定R5，且`R5=x30000004`：

```text
R31 ← x40000004
PC  ← R5 = x30000004
```

两例都把返回地址保存到R31；差别是JAL由偏移计算目标，JALR直接取寄存器内容。教材JALR例使用R5，C10同类例使用R3，不影响上述语义。
