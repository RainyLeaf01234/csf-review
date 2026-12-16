---
id: M5-E09
module_id: M5
title: Multiply调试为何10乘3得到40
kind: example
origin_type: 教材附录原例
knowledge_point_ids: [M5-01, M5-03, M5-19, M5-20]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "附录D.1—D.2，印刷352、355—356／PDF362、365—366"
answer_provenance: 原页程序、R4=10、R5=3和实际R2=40；逐轮状态为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M5-E09 Multiply调试为何10乘3得到40

## 原页题设

附录D.1用重复加法计算R4×R5，结果放R2。设`R4=10`、`R5=3`，数学结果应为30，但原页实际观察到`R2=40`。循环核心为：

```asm
LOOP: ADD  R2,R2,R4
      SUBI R5,R5,#1
      SLTI R3,R5,#0
      BEQZ R3,LOOP
```

## 逐轮复核

R2初始为0。每轮先加R4，再将R5减1：

| 已执行循环体次数 | 减1后的R5 | SLTI结果R3 | 是否回跳 |
|---:|---:|---:|---|
| 1 | 2 | 0 | 是 |
| 2 | 1 | 0 | 是 |
| 3 | 0 | 0 | 是 |
| 4 | -1 | 1 | 否 |

循环体执行4次，所以`R2=4×10=40`，比正确结果多一次加法。原页建议单步定位这一错误；本例只采用D.1的SLTI／BEQZ调试版，不与D.3的BNEZ子例程版本混写。
