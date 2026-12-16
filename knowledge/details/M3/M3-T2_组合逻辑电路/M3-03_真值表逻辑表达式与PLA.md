---
id: M3-03
module_id: M3
topic_id: M3-T2
title: 真值表、逻辑表达式与PLA
kind: knowledge_point
textbook:
  chapter: 第7章
  sections: ["7.3"]
  printed_pages: "107、110—111"
  pdf_pages: "117、120—121"
ppt_sources:
  - file: "C4 数字逻辑电路_2026.pdf"
    pages: "35—43、58"
example_ids: [M3-E01]
exercise_ids: [EX-07-02, EX-07-06, EX-07-07, EX-07-09]
related_ids: [M3-02, M3-12]
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
verification_scope: 真值表、标准与或式、门级转换和PLA基本组织
---

# M3-03 真值表、逻辑表达式与PLA

## 核心概念

- 组合逻辑输出只由当前输入决定，不保存历史状态。
- $n$ 个输入有 $2^n$ 种输入组合。由输出为1的行可写标准与或式，再化简并转换为门电路；反向分析则逐级写子表达式。
- 二输入异或：

$$
A\oplus B=\bar AB+A\bar B
$$

```diagram
id: m3-03-xor-gates
alt: 异或门门级电路：A 经非门得 A' 与 B 相与得 A'·B；B 经非门得 B' 与 A 相与得 A·B'；两路经或门输出 A'B + AB'。
caption: 图 M3-03a 异或门门级实现：A⊕B = A'B + AB'
source: 依据教材 7.3（印刷 107、110—111／PDF 117、120—121）与 C4 p35—43 的表达式到门电路转换由网页自绘，仅作示意，非教材原图
```

- PLA的可编程与阵列产生所需乘积项，或阵列把选定乘积项相加，可实现多输出组合函数。

```diagram
id: m3-03-pla
alt: PLA 示意图：输入 A、B 及其经非门得到的 A'、B' 进入与阵列，两个乘积项 A'·B 与 A·B' 再经或阵列输出 A'B + AB'。
caption: 图 M3-03b PLA 与阵列＋或阵列实现异或表达式
source: 依据教材 7.3（印刷 110—111／PDF 120—121）与 C4 p58 的 PLA 组织由网页自绘，仅作示意，非教材原图
```
- 与、或、非构成逻辑完备组，但“完备”不表示实现门数最少。

## 解题步骤

1. 固定输入顺序，列全 $2^n$ 行。
2. 标出输出为1的行，逐行写乘积项。
3. 用布尔代数化简，再选择门级或PLA实现。
4. 反向核对至少若干输入组合，防止化简改变函数。

## 易错点

- 漏列真值表输入组合。
- 把PLA当作时序存储器。
- 认为教材没有代数化简；教材印刷111已有实例，最小项体系才是后续课件明确拓展。

## 复习入口

教材7.3，印刷107、110—111／PDF117、120—121；C4 p35—43、p58；典型例题 `M3-E01`；习题记录 `EX-07-02`、`EX-07-06`、`EX-07-07`、`EX-07-09`。
