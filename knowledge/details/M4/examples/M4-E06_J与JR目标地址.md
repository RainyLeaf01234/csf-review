---
id: M4-E06
module_id: M4
title: J与JR的目标地址
kind: example
origin_type: PPT原例
knowledge_point_ids: [M4-06, M4-08]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF53—54"
answer_provenance: 原页J订正版与JR语义；地址展开为整理说明
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M4-E06 J与JR的目标地址

## J原例

```text
J x0654320
本条指令地址PC0=x40000000
```

J型opcode为`101100`，26位偏移先符号扩展。采用C5 p54的边界对齐订正版：

```text
PC ← PC0 + 4 + SEXT(x0654320)
   = x40000000 + x00000004 + x00654320
   = x40654324
```

## JR原例

```text
JR R3
PC ← R3
```

JR的`[25:21]`给出R3，`[20:0]`未用并置0。R3直接提供下一条指令的32位地址，不执行J的`PC0+4+SEXT(Imm26)`计算。
