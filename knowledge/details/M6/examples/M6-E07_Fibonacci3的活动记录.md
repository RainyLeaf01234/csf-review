---
id: M6-E07
module_id: M6
title: Fibonacci(3)的活动记录
kind: example
origin_type: 教材原例
knowledge_point_ids: [M6-08, M6-11, M6-12]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "图17.15—17.17，印刷324—327／PDF334—337"
answer_provenance: 原页给定递归定义、调用次序、代数结果和DLX保存恢复；调用数与深度为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M6-E07 Fibonacci(3)的活动记录

## 教材递归定义

```text
f(0)=1，f(1)=1，f(n)=f(n-1)+f(n-2)
```

因此数列为1、1、2、3、5、8、13……，不能换成另一种`f(0)=0`的定义来分析本例。

## 调用与返回

原页展开：

```text
Fibonacci(3)
= Fibonacci(2) + Fibonacci(1)
= (Fibonacci(1) + Fibonacci(0)) + Fibonacci(1)
= 1 + 1 + 1
= 3
```

实际进入函数的次序为：

```text
Fibonacci(3)
Fibonacci(2)
Fibonacci(1)
Fibonacci(0)
Fibonacci(1)
```

| 阶段 | 尚未返回的Fibonacci活动记录（由早到晚） | 事件 |
|---|---|---|
| 初始 | F3 | main调用F3 |
| 第一子调用深入 | F3、F2、F1 | F1返回1，释放F1记录 |
| 第二子调用 | F3、F2、F0 | F0返回1，F2求得2并返回 |
| 最外层第二子调用 | F3、F1 | F1返回1 |
| 完成 | — | F3求得3并返回main |

每次调用都有自己的活动记录。总调用数为5，但Fibonacci函数的最大同时深度为3层（F3、F2及其一个子调用）；两者不能混为同一个栈空间指标。

## DLX保存恢复

图17.17每层进入时依次保存：

```text
R4（参数寄存器）、R31（返回地址）、R16、R17（寄存器及中间结果）
```

返回值经R2传递，退出时按相反顺序恢复。这里四个保存项合计16字节，只描述该示例的显式保存部分，不代表所有递归函数都具有相同帧布局。C10的Factorial正确栈版每层保存R1和R31共8字节，是另一段代码，不能套用到本例。
