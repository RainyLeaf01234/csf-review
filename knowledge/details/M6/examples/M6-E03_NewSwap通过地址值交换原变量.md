---
id: M6-E03
module_id: M6
title: NewSwap通过地址值交换原变量
kind: example
origin_type: 教材原例
knowledge_point_ids: [M6-04, M6-02]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "图16.4—16.5，印刷292—294／PDF302—304"
answer_provenance: 原页给定初值、地址、机器代码和三阶段栈状态；下表按原页整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M6-E03 NewSwap通过地址值交换原变量

## 题设

`main`中有`valueA=3`、`valueB=4`，调用：

```c
NewSwap(&valueA, &valueB);
```

被调用函数接收两个整数指针，并执行：

```c
tempVal = *firstVal;
*firstVal = *secondVal;
*secondVal = tempVal;
```

教材假定`valueA`和`valueB`的地址分别为`x7FFFFFEC`、`x7FFFFFE8`，形参R4、R5保存这两个地址值。

## 原页状态跟踪

| 已执行到图16.4语句 | valueA（地址`x7FFFFFEC`） | valueB（地址`x7FFFFFE8`） | 含义 |
|---|---:|---:|---|
| 调用前 | 3 | 4 | 调用者原对象尚未修改 |
| 第05行后 | 3 | 4 | R16取得`*firstVal`的旧值3 |
| 第07行后 | 4 | 4 | 把`*secondVal`写入`*firstVal` |
| 第08行后 | 4 | 3 | 把保存的旧值3写入`*secondVal` |

对应核心DLX代码：

```asm
LW   R8,0(R4)    /* 读取*firstVal */
ADDI R16,R8,#0   /* tempVal=*firstVal */
LW   R9,0(R5)    /* 读取*secondVal */
SW   0(R4),R9    /* 修改valueA */
SW   0(R5),R16   /* 修改valueB */
```

## 结论与边界

最终`valueA=4`、`valueB=3`。传入函数的是两个**地址值的副本**，C仍采用值传递；函数能修改调用者对象，是因为`SW 0(R4)`和`SW 0(R5)`沿地址写入原存储单元。普通`Swap(valueA,valueB)`只交换整数值的形参副本，不会产生这一结果。
