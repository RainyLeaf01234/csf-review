---
id: M1-E05
module_id: M1
title: DLX重复加法乘法调试
kind: example
origin_type: PPT原例
knowledge_point_ids: [M1-12]
sources:
  - file: "C07 汇编语言.pdf"
    location: "PDF70—72"
answer_provenance: 原页错误结果与修正方向；原页未印更正后的数值答案
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M1-E05 DLX重复加法乘法调试

## 题目

`R4=10`、`R5=3`，程序用重复加法求乘积。跟踪发现 `R5` 已为0后仍多执行一轮，分析错误结果。

## 原页跟踪

累加序列为：

```text
10 → 20 → 30 → 40
```

## 原页答案

```text
R2 = 40
```

原页给出的修正方向是把终止判断改为 `R5<=0?`，或改用 `BNEZ R5` 回环；原页未另印更正后的数值答案，本例不将其他数值标作原页答案。
