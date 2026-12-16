---
id: M1-E04
module_id: M1
title: 月份程序的else配对
kind: example
origin_type: 教材原例
knowledge_point_ids: [M1-08, M1-12]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "第5章，印刷72／PDF82"
answer_provenance: 原页调试结论
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M1-E04 月份程序的else配对

## 题目

月份程序输入 `month=2`，但代码没有用复合语句明确外层 `if(month!=2)` 的范围。为什么看不到预期的28或29天输出？

## 调试结论

- 外层 `if(month!=2)` 对输入2为假。
- 单步跟踪发现，`else`实际与最近的、尚未匹配的内层`if`配对，而不是与外层配对。
- 因而控制流没有进入预期的输出路径。

## 原页答案

没有见到预期输出：

```text
The month has 28 or 29 days
```

缩进不能改变`else`配对规则，应使用大括号明确控制范围。
