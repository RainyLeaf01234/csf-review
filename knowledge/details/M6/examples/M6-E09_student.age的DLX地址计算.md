---
id: M6-E09
module_id: M6
title: student.age的DLX地址计算
kind: example
origin_type: 教材原例
knowledge_point_ids: [M6-02, M6-14]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "附录B.1及图B.1，印刷336—338／PDF346—348"
answer_provenance: 原页给定64单元结构体、R30约定和3条汇编；下列偏移拆分为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M6-E09 student.age的DLX地址计算

## 原页布局与约定

教材`struct stuType`依次包含：

```text
char num[10]       10个单元
char name[10]      10个单元
int age             4个单元
int course[5]      20个单元
int examScore[5]   20个单元
合计                64个单元
```

局部变量`student`位于运行时栈，假定R30指向`student`下面的一个字。因此基址为`R30-64`；`age`之前有两个10单元字符数组，故相对结构体基址偏移20。

## 原页汇编

```asm
subi  r8,r30,#64    /* R8：student的基址 */
addi  r9,r0,#18     /* R9：18 */
sw    20(r8),r9     /* student.age=18 */
```

独立复核地址关系：

```text
student基址 = R30 - 64
student.age地址 = student基址 + 20 = R30 - 44
```

第一条指令不是把`age`定位到R30-64，而是先定位整个结构体的基址；第三条指令再加成员偏移20。两个步骤合并后才能解释最终写入地址。

## 边界

64和20都依赖教材这一版成员定义及其存储单元约定。附录C链表中的`Student`结点定义不同，不能直接沿用本例的大小和偏移。
