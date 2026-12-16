---
id: M5-E05
module_id: M5
title: 两次getchar与遗留换行
kind: example
origin_type: 教材与PPT原例
knowledge_point_ids: [M5-16]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "图13.12，印刷236—237／PDF246—247"
  - file: "C09 自陷例程和中断.pdf"
    location: "PDF67、76"
answer_provenance: 原页程序和输出结果；输入流位置说明为按原例整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M5-E05 两次getchar与遗留换行

## 原页题设

程序连续执行两次`getchar()`，分别存入`inChar1`和`inChar2`。键盘输入`A`后按回车。

## 输入流与结果

回车后释放到输入流的字符依次是：

```text
'A' → 换行
65  → 10
```

第一次调用消耗`'A'`，第二次调用立即消耗遗留的换行符，而不是等待另一个普通字符。因此原页结果为：

```text
inChar1 = 65    // 'A'
inChar2 = 10    // '\n'
```

关键不是`getchar`忽略空白，而是它逐个取得流中的下一字符。
