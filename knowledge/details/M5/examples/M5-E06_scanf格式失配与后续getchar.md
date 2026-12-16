---
id: M5-E06
module_id: M5
title: scanf格式失配与后续getchar
kind: example
origin_type: 教材与PPT原例
knowledge_point_ids: [M5-16]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "印刷238—239／PDF248—249"
  - file: "C09 自陷例程和中断.pdf"
    location: "PDF90—91"
answer_provenance: 原页格式串、输入及变量结果；逐字符位置为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M5-E06 scanf格式失配与后续getchar

## 原页题设

```c
scanf("%d/%d/%d %lf", &month, &day, &year, &gpa);
a = getchar();
b = getchar();
```

输入为：

```text
08 08 90 4.15
```

## 流位置推演

第一个`%d`读入`08`，所以`month=8`。格式串随后要求普通字符`/`，输入流当前位置却是空格，匹配在此停止；`day`、`year`和`gpa`没有由本次调用赋值。

失配处及其后的字符不会被自动清空。后续两次`getchar`依次取得：

```text
a = 空格
b = '0'
```

这里`b`是字符`'0'`，ASCII值为48，不是数值0。推演格式化输入必须同时记录变量结果和未消耗字符。
