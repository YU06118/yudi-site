export const site = {
  name: '余地 YUDAVID',
  nameEn: 'YUDAVID',
  tagline: '留一点余地',
  identity: '计算机科学与技术，大一',
  intro: '大一，学 HCIA 和 C 语言。课后做这个站，睡前读点科幻。',
  author: 'TDavid',

  email: 'a13662221963@163.com',
  github: 'https://github.com/YU06118',
  githubHandle: 'YU06118',
  description: '大一学生 TDavid 的个人站。学网络和 C 语言，课下写点代码、读点科幻。',
}

export type NavItem = { label: string; path: string; en: string }

export const navItems: NavItem[] = [
  { label: '首页', path: '/', en: 'Index' },
  { label: '学习', path: '/study/', en: 'Study' },
  { label: '代码', path: '/code/', en: 'Code' },
  { label: '阅读', path: '/reading/', en: 'Reading' },
  { label: '校园', path: '/campus/', en: 'Campus' },
  { label: '文章', path: '/journal/', en: 'Journal' },
  { label: '知识库', path: '/knowledge/', en: 'Knowledge' },
  { label: '标志', path: '/identity/', en: 'Identity' },
  { label: '关于', path: '/about/', en: 'About' },
  { label: '实验', path: '/lab/', en: 'Lab' },

  { label: '档案', path: '/archive/', en: 'Archive' },
]
