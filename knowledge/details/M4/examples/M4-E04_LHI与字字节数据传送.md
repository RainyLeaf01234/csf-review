---
id: M4-E04
module_id: M4
title: LHI与字／字节数据传送
kind: example
origin_type: PPT原例
knowledge_point_ids: [M4-03, M4-05, M4-06]
sources:
  - file: "C5 指令集架构_2026.pdf"
    location: "PDF37、41—46"
answer_provenance: 原页寄存器、存储器初值及结果；按共同步骤整理
generation_status: 已生成
source_status: 已核对来源
verification_status: 已核验正确
---

# M4-E04 LHI与字／字节数据传送

## LHI原例

```text
LHI R2,x1234
R2 ← x12340000
```

立即数被放到结果高16位，低16位为0。

## 访存原例的共同题设

以下四个小例按原页独立理解，不与上面的LHI结果串联执行。共同基址和偏移为：

```text
R2=x56780000，Imm16=x1234
EA=R2+SEXT(Imm16)=x56781234
```

| 指令 | 原页数据与访问范围 | 原页结果 |
|---|---|---|
| `LW R1,x1234(R2)` | 读`x56781234`—`x56781237`，字为`x0F0F0F0F` | R1=`x0F0F0F0F` |
| `LB R1,x1234(R2)` | 只读`x56781234`中的`x0F` | 符号扩展后R1=`x0000000F` |
| `SW R1,x1234(R2)`，R1=`x0F0F0F0F` | 写`x56781234`—`x56781237` | 四字节组成`x0F0F0F0F` |
| `SB R1,x1234(R2)`，R1=`x0F0F0F0F` | 只写`x56781234` | 写入R1低8位`x0F`，其余三个单元不变 |

Load与Store方向相反；LW/SW访问连续四字节，LB/SB只访问起始字节。LB需要符号扩展，SB只取源寄存器低8位。
