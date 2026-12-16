---
id: M6-E02
module_id: M6
title: Factorial未初始化与输入检查
kind: example
origin_type: 教材原例
knowledge_point_ids: [M6-01, M6-03]
sources:
  - file: "计算系统基础（课本）.pdf"
    location: "例15.1—15.2、图15.13及印刷281页修正版，印刷279—281／PDF289—291"
answer_provenance: 错误定位、result=1和n<1||n>12检查均来自原页；12!与13!的范围比较为独立复核
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M6-E02 Factorial未初始化与输入检查

## 原例的错误版本

图15.13中的`Factorial`用循环计算`1×2×…×n`，但局部变量只声明、未初始化：

```c
int Factorial(int n) {
    int i;
    int result;

    for (i = 1; i <= n; i++)
        result = result * i;
    return result;
}
```

第一次执行`result=result*i`时就使用了尚未初始化的`result`。教材建议在调用行设置断点，用Step Into进入函数并观察`result`，从而定位这一语义错误。不能为这份错误程序编造某个确定的数值输出。

## 第一次修正：初始化累乘结果

例15.2把声明改为：

```c
int result = 1;
```

这样循环从乘法单位元1开始。对满足后续输入规格的`n`，循环结束后依次形成`1!、2!、…、n!`。初始化修复只解决累乘初值问题，不会自动处理非法输入或整数溢出。

## 第二次修正：明确输入规格

原页进一步指出，`n<=0`不符合该程序的规格，过大输入会使`n!`超出整型范围。修正版增加：

```c
if (n < 1 || n > 12) {
    printf("Bad input. Input must be >= 1 and <= 12. \n");
    return -1;
}
```

因此本例接受`1<=n<=12`，非法输入打印警告并返回-1。这里按教材规格拒绝0，不把数学上的`0!=1`自行加入原函数。

独立复核边界值：`12!=479001600<2^31-1`，而`13!=6227020800>2^31-1`，与原页选择12作为上界一致。该比较是本例的数值复核，不冒充原页另附的运行输出。

## 版本边界

这是第15章的**循环调试例**，经历“未初始化→初始化为1→增加输入检查”三个阶段。第17章的递归Factorial使用`if(n==1) return 1;`，没有这段输入检查；两个版本不能拼成一份所谓教材原代码。
