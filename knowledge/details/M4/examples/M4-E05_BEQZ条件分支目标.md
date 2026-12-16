---
id: M4-E05
module_id: M4
title: BEQZ条件分支目标
kind: example
origin_type: PPT原例
knowledge_point_ids: [M4-07]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF49—52"
answer_provenance: 原页分支条件、地址计算及结果；PC0记号用于避免基准混淆
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M4-E05 BEQZ条件分支目标

## 原页题设

```text
BEQZ R3,x1234
本条指令地址PC0=x40000000
R3=0
```

编码中`[25:21]`给出R3，`[20:16]`未用，`[15:0]=x1234`。

## 原页地址结果

取指后顺序PC先变为`PC0+4`。因为R3=0，分支成立：

```text
PC ← PC0 + 4 + SEXT(x1234)
   = x40000000 + x00000004 + x00001234
   = x40001238
```

若R3不为0，则不装入该目标，保留顺序地址`x40000004`。BNEZ的判断条件相反；偏移必须先符号扩展，且只加一次取指后的4。
