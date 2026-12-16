---
id: M6-E01
module_id: M6
title: main、A、B调用的运行时栈
kind: example
origin_type: 教材原例
knowledge_point_ids: [M6-02]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "图15.4—15.5，印刷269—270／PDF279—280"
answer_provenance: 原页给定调用关系和六幅运行时栈状态；下表按图15.5顺序整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M6-E01 main、A、B调用的运行时栈

## 题设

图15.4包含`main`、`A`、`B`三个函数，调用关系为：

```c
/* main中 */
y = A(x1, x2, x3, x4, x5);
z = B(y);

/* A中 */
y = B(x);
```

因此`main`先调用`A`，`A`调用`B`；两次返回后，`main`再直接调用`B`。题目重点不是各函数的具体计算，而是每次调用如何建立和撤销活动记录。

## 原页栈状态跟踪

| 图15.5阶段 | 当前执行位置 | 运行时栈中的活动记录（栈底→栈顶） | 状态变化 |
|---|---|---|---|
| (a) | 程序开始执行`main` | main | 建立main的活动记录 |
| (b) | main调用A后 | main→A | 压入本次A的活动记录 |
| (c) | A调用B后 | main→A→B | 再压入本次B的活动记录 |
| (d) | B返回A后 | main→A | 弹出B，A继续执行 |
| (e) | A返回main后 | main | 弹出A，main继续执行 |
| (f) | main直接调用B后 | main→B | 为这次B调用建立新活动记录 |

## 结论与边界

运行时栈向低地址增长，R29始终指向当前栈顶，R30指向当前活动记录基址。(c)与(f)都执行`B`，但调用者、返回联系和栈中已有活动记录不同；不能给函数`B`只保留一份全局固定记录。

本例只说明调用与返回的栈状态，没有给出`y`、`z`的数值，不能自行编造计算结果。五个参数的具体机器传递和活动记录内部布局见M6-02。
