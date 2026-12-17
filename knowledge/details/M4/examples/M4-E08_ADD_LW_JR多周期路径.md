---
id: M4-E08
module_id: M4
title: ADD、LW与JR的多周期路径
kind: example
origin_type: PPT原例
knowledge_point_ids: [M4-08, M4-12, M4-14]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF101—134"
answer_provenance: 原页RTL、写回字段和JR地址结果；按公共阶段与分支路径整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M4-E08 ADD、LW与JR的多周期路径

## 公共取指与译码

```text
取指：MAR←PC；ALUOut←PC+4
      MDR←M[MAR]；PC←ALUOut
      IR←MDR
译码：A←Reg[IR[25:21]]
      B←Reg[IR[20:16]]
      ALUOut←PC+SEXT(IR[15:0])
```

译码阶段的并行结果不一定被后续使用。PC已经在取指时加4，后续不再重复加4。

## 三条指令的后续路径

| 指令 | 执行与后续RTL | 写回／结束 |
|---|---|---|
| `ADD R1,R4,R2` | `ALUOut←A+B`，不访问数据存储器 | `Reg[IR[15:11]]←ALUOut`，即写R1 |
| `LW R1,x1234(R2)` | `ALUOut←A+SEXT(IR[15:0])`；`MAR←ALUOut`；`MDR←M[MAR]`，必要时等待R | `Reg[IR[20:16]]←MDR`，即写R1 |
| `JR R3` | 完成分支时装入`PC←A`，不使用并行计算的Imm16目标 | 只需取指、译码／取寄存器、完成分支三个阶段 |

ADD写回选择`[15:11]`和ALUOut，LW写回选择`[20:16]`和MDR，不能互换。

## JR原页地址结果

JR从PC=`x80008000`开始，取指后PC=`x80008004`；若指令开始时R3=`x80004000`，完成分支后：

```text
PC=x80004000
```

下一条指令从`x80004000`取指，而不是从`x80008004`取指。本例只整理多周期路径，不计算习题8.6、8.7的周期数或性能答案。

每条指令逐周期的控制信号取值，以及 PC=`x40000000` 时 `LW R2 R1 x1234` 的完整走查，见 `M4-13`。
