---
id: M3-E06
module_id: M3
title: DLX取指三个时钟周期
kind: example
origin_type: PPT原例
knowledge_point_ids: [M3-11]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF101—106"
answer_provenance: 原页寄存器转移与地址答案；按状态整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M3-E06 DLX取指三个时钟周期

## 题目

PC初始为 `x40000000`。按单总线多周期数据通路整理取指的三个时钟周期。32位指令占4个连续字节。

## 原页过程

**状态1：**

```text
MAR ← PC = x40000000
ALUOut ← PC + 4 = x40000004
```

**状态2：**

```text
MDR ← Mem[MAR]
PC ← ALUOut = x40000004
```

**状态3：**

```text
IR ← MDR
```

PC在状态2已经更新，后续译码、执行不再重复加4。
