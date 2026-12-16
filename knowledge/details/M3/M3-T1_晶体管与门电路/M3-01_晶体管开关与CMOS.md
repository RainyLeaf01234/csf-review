---
id: M3-01
module_id: M3
topic_id: M3-T1
title: 晶体管开关与CMOS
kind: knowledge_point
textbook:
  chapter: 第7章
  sections: ["7.1"]
  printed_pages: "101—102"
  pdf_pages: "111—112"
ppt_sources:
  - file: "C4 数字逻辑电路_2026.pdf"
    pages: "8—15"
example_ids: []
exercise_ids: [EX-07-01]
related_ids: [M3-02]
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
verification_scope: 教材开关模型、CMOS反相器及课件物理补充
---

# M3-01 晶体管开关与CMOS

## 核心概念

- 在教材的3.3 V／0 V示例中，NMOS栅极为3.3 V时导通、0 V时截止；PMOS相反。
- CMOS用互补的PMOS、NMOS网络实现逻辑。反相器上接PMOS、下接NMOS，输出为：

$$
Y=\bar A
$$

```diagram
id: m3-01-cmos-inverter
alt: CMOS 反相器：上方 PMOS 接 VDD，下方 NMOS 接 GND，输入 A 接两管栅极，输出 Y 从两管漏极引出；A=0 时输出 1，A=1 时输出 0。
caption: 图 M3-01 CMOS 反相器：上拉 PMOS 与下拉 NMOS 互补，输出 Y = A'
source: 依据教材 7.1（印刷 101—102／PDF 111—112）与 C4 p8—15 的 CMOS 反相器结构由网页自绘，仅作示意，非教材原图
```

- C4 p8—11补充掺杂和MOS结构，用于解释开关来源；答题仍以教材开关模型为主。

## 分析方法

1. 判断每个晶体管类型及栅极输入。
2. 判定导通／截止，再沿上拉、下拉网络分析输出。
3. 检查输出能否被确定驱动，避免把开关图直接当成门符号真值表。

## 易错点

- 把“栅极高电平导通”同时套到PMOS。
- 交换CMOS反相器的上下晶体管。
- 只看单个晶体管，不分析互补网络整体。

## 复习入口

教材7.1，印刷101—102／PDF111—112；C4 p8—15；习题记录 `EX-07-01`。
