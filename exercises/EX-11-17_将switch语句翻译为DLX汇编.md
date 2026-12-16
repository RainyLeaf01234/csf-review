---
id: EX-11-17
number: "11.17"
title: 将switch语句翻译为DLX汇编
kind: exercise
textbook:
  chapter: 第11章
  sections: ["习题"]
  printed_pages: "203-204"
  pdf_pages: "213-214"
ppt_notes: "C07 p101（练习，考虑编译优化）"
generation_status: 已生成
source_status: 已核对来源
answer_status: 原页未附答案；讲解为AI助教整理
---

# EX-11-17 习题 11.17 将 switch 语句翻译为 DLX 汇编

> **阅读说明**：题面依据教材第11章习题 11.17（印刷 203—204／PDF 213—214）整理；下面的翻译与优化讨论属于 AI 助教补充，原页未附答案，不冒充教材答案。答案不唯一。

## 课本原题

11.17 使用 DLX 的 C 编译器对如下 switch 语句进行编译，写出 DLX 汇编代码。

```c
int i,j,k,x;
......
switch(i) {
case 0:
  x = k + j;
  break;
case 1:
  x = k - j;
  break;
case 2:
  x = i + k;
  break;
default:
  x = i - k;
}
```

## 讲解

### 约定

按课件 C07 p90—101 的翻译思路，为方便书写约定：`i` 在 R1、`j` 在 R2、`k` 在 R3、`x` 在 R4，R5 为临时寄存器（真实编译器也可按 R16～R23 分配）。`switch` 的本质是“依次比较 i 与各 case 值 → 相等就跳到对应分支 → 都不等走 default；每个分支执行后要能到达出口”。

### 参考程序（比较链）

```asm
        SEQI R5,R1,#0           ; i == 0 ?
        BNEZ R5,CASE0           ; 是 → case 0
        SEQI R5,R1,#1           ; i == 1 ?
        BNEZ R5,CASE1           ; 是 → case 1
        SEQI R5,R1,#2           ; i == 2 ?
        BNEZ R5,CASE2           ; 是 → case 2
        SUB  R4,R1,R3           ; default: x = i - k
        J    END
CASE0:  ADD  R4,R3,R2           ; x = k + j
        J    END                ; break
CASE1:  SUB  R4,R3,R2           ; x = k - j
        J    END                ; break
CASE2:  ADD  R4,R1,R3           ; x = i + k
END:    TRAP x00                ; 即 switch 之后的汇合点（示意）
```

（末尾 `TRAP x00` 只是示意“switch 结束后停机/汇合”，真实程序中 `END` 之后是 switch 后面的语句。）

### 逐分支验证

| i | j | k | 走的分支 | 结果 x |
|---:|---:|---:|---|---:|
| 0 | 2 | 3 | case 0：k+j | 5 |
| 1 | 2 | 3 | case 1：k−j | 1 |
| 2 | 2 | 3 | case 2：i+k | 5 |
| 5 | 2 | 3 | default：i−k | 2 |

### 翻译要点（对照 M5-07）

- **条件形成 → 分支**：DLX 子集的条件分支主要按“寄存器是否为 0”判断，所以先用 `SEQI Rd,Rs,#imm` 把“i 是否等于常数”变成 0/1 条件值放临时寄存器 R5，再用 `BNEZ` 判真跳转；
- **每个 case 末尾要断开**：`break` 翻译成 `J END`，跳过其余分支；漏掉就会“贯穿”执行下一个 case 的语句（C 的 switch 本来就会贯穿，但这里每个 case 都有 break）；
- **default 兜底**：所有比较都不成立时，顺序执行落到 default 的 `SUB R4,R1,R3`；执行完用 `J END` 跳过 case 块（若 default 写在最后且后面紧接 END，也可不跳）；
- **汇合点 END**：各分支执行完都到 END 继续后面的语句。

### 编译优化讨论（题目提示“考虑编译优化”）

三个 case 值 0、1、2 是**连续**的，可以考虑两种实现：

1. **比较链（上面写法）**：最多 3 次 `SEQI`+`BNEZ`。分支少时简单、不需要额外的数据表，适合这里只有 3 个 case 的情形；
2. **跳转表**：先做范围检查（若 `i < 0` 或 `i > 2` 就直接走 default），否则用 `i×4` 作为下标查表取出 case 入口地址，再用 `JR` 间接跳转：

```text
    若 i < 0 或 i > 2 → DEFAULT        ; 范围检查（可用 SLTI 等比较指令）
    R5 ← i << 2                        ; SLLI 左移 2 位 = 乘 4（每项 4 字节）
    R5 ← 表基址 + R5                   ; 加跳转表首地址
    R5 ← LW 0(R5)                      ; 取出 case 入口地址
    JR R5                              ; 间接跳转到对应分支
```

跳转表把“逐个比较”的一次次条件分支换成“一次范围检查 + 访存 + 间接跳转”；case 值连续且分支数量多时更高效，但需要额外的存储表、装载表基址（涉及高地址展开）以及 `JR` 指令。对于本题 3 个分支，比较链已经足够，优化时应保持语义不变：不能漏掉 default，也不能让 case 0/1 落到 case 2。

## 易错点

- **漏写 `break` 对应的 `J END`**：case 0、case 1 末尾若没有 `J END`，会顺序掉进下一个 case，结果被覆盖。
- **分支极性写反**：`SEQI R5,R1,#0` 后应 `BNEZ R5,CASE0`（相等 → 条件值 1 → 跳）；若写成 `BEQZ`，不等时反而跳走。
- **比较常数或寄存器用错**：case 0/1/2 比的是 `i`（R1）与立即数 0/1/2；default 的公式是 `i - k`，不是 `k - i`。
- **case 2 与 case 1 的表达式写混**：case 1 是 `k - j`（R3−R2），case 2 是 `i + k`（R1+R3）。
- **default 分支位置错**：default 应在所有 case 比较都失败后才执行；放在比较链前面会抢走其他分支。
- **以为 `SEQI` 直接改变 PC**：比较指令只产生 0/1 条件值，必须配合 `BEQZ`/`BNEZ` 才能跳转。
- **把跳转表的“范围检查”漏掉**：没有范围检查直接按 `i×4` 查表，`i` 为负数或过大会读到无关内存。
- **把 `switch` 写成顺序执行**：switch 只会执行匹配的那一个分支（本例各 case 有 break），不是把所有分支都算一遍。

## 来源与复习入口

教材定位：第11章 习题 11.17，印刷 203—204／PDF 213—214。

课件作业提示：C07 p101（练习，考虑编译优化）。

关联知识点：C-DLX编译与控制结构翻译。

下一步：回看「C-DLX编译与控制结构翻译」中条件形成 → 条件分支 → 汇合点的骨架，以及 C07 p99—101 对 switch 与编译优化的讨论；再结合 11.16 的变量分配约定。
