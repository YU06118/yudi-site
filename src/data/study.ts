export type CourseStatus = '已完成' | '进行中' | '计划中'

export type Course = {
  name: string
  code: string
  status: CourseStatus
  progress: number
  note: string
}

export const courses: Course[] = [
  {
    name: '华为 HCIA 网络技术学习指南',
    code: 'HCIA',
    status: '进行中',
    progress: 65,
    note: '这周在配静态路由。书上的拓扑能在模拟器里 ping 通了，VLAN 还是老配错。',
  },
  {
    name: '电路基础',
    code: 'EE-101',
    status: '进行中',
    progress: 45,
    note: '基尔霍夫定律、戴维南等效。第一次发现公式和实验板上的电压真能对上。',
  },
  {
    name: 'C 语言程序设计',
    code: 'C-101',
    status: '进行中',
    progress: 70,
    note: '指针那一章反复看了三遍，才敢说自己大概懂了地址是怎么回事。',
  },
  {
    name: '高等数学（上）',
    code: 'MATH-1',
    status: '进行中',
    progress: 55,
    note: '极限与导数。老师说以后学算法会用到，现在还没感觉。',
  },
  {
    name: '计算机网络',
    code: 'NET-201',
    status: '计划中',
    progress: 0,
    note: '想在大二前把 HCIA 的底子补到能跟上课程。',
  },
]

export type LearningStage = {
  stage: string
  title: string
  items: string[]
}

export const learningPath: LearningStage[] = [
  { stage: '01', title: '写过', items: ['计算机基础操作', 'C 语言基础语法', 'Git 基本命令'] },
  { stage: '02', title: '正在学', items: ['HCIA 网络技术', '电路基础', '数据结构入门'] },
  { stage: '03', title: '想学', items: ['Python', 'Web 前端', '操作系统'] },
]

export const studyEssay = {
  title: '我理解的计算机科学',
  subtitle: '入学两个月的一点想法',
  paragraphs: [
    '开学前我以为计算机就是写代码。第一次配路由器，命令敲完还是 ping 不通，才发现得先想清楚包从哪进、查哪张表、从哪出。',
    '在 HCIA 的学习里这一点特别明显。配一台路由器，命令只是最后一步。先想清楚包的路径：从哪个接口进，查哪张表，从哪个接口出。',
    '电路作业会套公式，到了实验板就不知道该测哪两个点。',
    '现在觉得，大部分时间是在把问题说清楚，敲代码反而在后面。这个结论可能过两年就变，先记着。',
  ],
}
