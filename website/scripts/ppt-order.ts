export interface PresentationTopic {
  id: string;
  title: string;
  knowledgePointIds: string[];
}

export interface PresentationModule {
  id: string;
  title: string;
  topics: PresentationTopic[];
}

// 网页展示框架：前半部分保留既有模块，后半部分 C5—C10 按 PPT 章节搭建。
// 知识点 ID、正文、例题、习题与来源定位均沿用原知识数据。
export const PRESENTATION_MODULES: PresentationModule[] = [
  {
    id: 'M1',
    title: '计算系统与程序设计基础',
    topics: [
      { id: 'M1-T1', title: '计算系统与抽象层次', knowledgePointIds: ['M1-01', 'M1-03', 'M1-02'] },
      { id: 'M1-T2', title: '从高级语言到 C 表达式', knowledgePointIds: ['M1-04', 'M1-05', 'M1-06', 'M1-07'] },
      { id: 'M1-T3', title: '控制结构与问题求解', knowledgePointIds: ['M1-08', 'M1-09', 'M1-10'] },
      { id: 'M1-T4', title: '测试、调试与正确编程', knowledgePointIds: ['M1-11', 'M1-12'] },
    ],
  },
  {
    id: 'M2',
    title: '数据的机器级表示与运算',
    topics: [
      { id: 'M2-T1', title: '位、数制与整数编码', knowledgePointIds: ['M2-01', 'M2-02', 'M2-03', 'M2-04'] },
      { id: 'M2-T4', title: '字符、浮点与 C 类型', knowledgePointIds: ['M2-10', 'M2-09', 'M2-11', 'M2-12'] },
      { id: 'M2-T2', title: '算术运算', knowledgePointIds: ['M2-05', 'M2-06'] },
      { id: 'M2-T3', title: '逻辑与位操作', knowledgePointIds: ['M2-07', 'M2-08'] },
    ],
  },
  {
    id: 'M3',
    title: '数字逻辑与存储',
    topics: [
      { id: 'M3-T1', title: '晶体管与门电路', knowledgePointIds: ['M3-01', 'M3-02'] },
      { id: 'M3-T2', title: '组合逻辑电路', knowledgePointIds: ['M3-03', 'M3-04', 'M3-05', 'M3-06'] },
      { id: 'M3-T3', title: '基本存储元件与存储器', knowledgePointIds: ['M3-07', 'M3-08'] },
      { id: 'M3-T4', title: '时序逻辑与有限状态机', knowledgePointIds: ['M3-09', 'M3-10'] },
      { id: 'M3-T6', title: '逻辑表达式化简｜PPT拓展', knowledgePointIds: ['M3-12', 'M3-13'] },
    ],
  },
  {
    id: 'C5',
    title: '指令集架构',
    topics: [
      { id: 'C5-T1', title: 'ISA概述与指令格式', knowledgePointIds: ['M4-01', 'M4-02'] },
      { id: 'C5-T2', title: '算术/逻辑运算指令', knowledgePointIds: ['M4-03', 'M4-04'] },
      { id: 'C5-T3', title: '数据传送指令', knowledgePointIds: ['M4-05', 'M4-06'] },
      { id: 'C5-T4', title: '控制指令与十个整数求和', knowledgePointIds: ['M4-07', 'M4-08', 'M4-09'] },
      { id: 'C5-T5', title: '冯·诺依曼模型与DLX数据通路', knowledgePointIds: ['M4-10', 'M4-11', 'M3-11'] },
      { id: 'C5-T6', title: '多周期五阶段与指令处理', knowledgePointIds: ['M4-12', 'M4-13', 'M4-14'] },
    ],
  },
  {
    id: 'C6',
    title: '机器语言程序设计',
    topics: [
      { id: 'C6-T1', title: '控制结构与机器程序示例', knowledgePointIds: ['M5-01', 'M5-02'] },
      { id: 'C6-T2', title: '机器程序测试与调试', knowledgePointIds: ['M5-03'] },
    ],
  },
  {
    id: 'C07',
    title: '汇编语言',
    topics: [
      { id: 'C07-T1', title: '汇编语言、指令与伪操作', knowledgePointIds: ['M5-04'] },
      { id: 'C07-T2', title: '两趟汇编与符号表', knowledgePointIds: ['M5-05'] },
      { id: 'C07-T3', title: '可执行映像、链接与模拟调试', knowledgePointIds: ['M5-06', 'M5-20'] },
      { id: 'C07-T4', title: 'C到DLX汇编', knowledgePointIds: ['M5-07'] },
    ],
  },
  {
    id: 'C08',
    title: '输入和输出',
    topics: [
      { id: 'C08-T1', title: '设备控制器、寄存器与内存映射I/O', knowledgePointIds: ['M5-10', 'M5-11'] },
      { id: 'C08-T2', title: '异步握手、就绪位与轮询', knowledgePointIds: ['M5-12'] },
    ],
  },
  {
    id: 'C09',
    title: '自陷例程和中断',
    topics: [
      { id: 'C09-T1', title: '系统调用、TRAP与服务例程', knowledgePointIds: ['M5-13', 'M5-14'] },
      { id: 'C09-T2', title: '中断驱动I/O、优先级与嵌套', knowledgePointIds: ['M5-15'] },
      { id: 'C09-T3', title: 'C的I/O流与格式化交互', knowledgePointIds: ['M5-16'] },
    ],
  },
  {
    id: 'C10',
    title: '子例程',
    topics: [
      { id: 'C10-T1', title: '子例程调用、返回与库', knowledgePointIds: ['M5-17', 'M5-18', 'M5-19', 'M6-01', 'M6-03'] },
      { id: 'C10-T2', title: '递归与栈机制', knowledgePointIds: ['M6-08', 'M5-08', 'M6-11', 'M6-12'] },
      { id: 'C10-T3', title: 'C-DLX存储分配与运行时栈', knowledgePointIds: ['M5-09', 'M6-02'] },
    ],
  },
  {
    id: 'M6',
    title: 'C 数据组织与递归应用',
    topics: [
      { id: 'M6-T2', title: '指针、数组与字符串', knowledgePointIds: ['M6-04', 'M6-05', 'M6-06', 'M6-07'] },
      { id: 'M6-T3', title: '递归设计与典型问题', knowledgePointIds: ['M6-09', 'M6-10'] },
      { id: 'M6-T5', title: '文件与动态数据组织', knowledgePointIds: ['M6-13', 'M6-14', 'M6-15', 'M6-16'] },
    ],
  },
];
