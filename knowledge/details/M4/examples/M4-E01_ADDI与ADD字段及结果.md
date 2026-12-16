---
id: M4-E01
module_id: M4
title: ADDI与ADD的字段及结果
kind: example
origin_type: PPT原例
knowledge_point_ids: [M4-02, M4-03, M4-04]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF25—26、38—39"
answer_provenance: 原页字段、寄存器初值和结果；按解码顺序整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M4-E01 ADDI与ADD的字段及结果

## ADDI原例

```text
ADDI R1,R4,#14
编码：000001 00100 00001 0000000000001110
执行前：R4=6
```

- `[25:21]=00100`给出SR1=R4，`[20:16]=00001`给出DR=R1。
- 16位立即数14先符号扩展为32位`x0000000E`。
- 原页结果：`R1←6+14=20`，R4保持6。

## ADD原例

```text
ADD R1,R4,R2
编码：000000 00100 00010 00001 00000 000001
执行前：R4=6，R2=3
```

| 字段 | 位段 | 含义 |
|---|---|---|
| opcode | `[31:26]` | `000000`，进入R型二次译码 |
| SR1 | `[25:21]` | R4 |
| SR2 | `[20:16]` | R2 |
| DR | `[15:11]` | R1 |
| function | `[5:0]` | `000001`，ADD |

原页结果：`R1←6+3=9`，两个源寄存器不变。两例对照可见，I型的`[20:16]`是DR，R型的同一位段是SR2。
