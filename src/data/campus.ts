export type TimelineItem = {
  date: string
  title: string
  desc: string
}

export const timeline: TimelineItem[] = [
  {
    date: '09 · 军训',
    title: '站军姿的那两周',
    desc: '晒得很黑，认识了同寝室的几个人。休息时大家聊的都是「你报了什么社团」。',
  },
  {
    date: '10 · 第一课',
    title: '实验室的第一节课',
    desc: '第一次走进专业实验室，桌上摆着没见过的仪器。老师说的每句话都记了，回来发现一大半没懂。',
  },
  {
    date: '10 · 课堂',
    title: '第一次课堂展示',
    desc: '三个人一组讲网络拓扑，我负责画图。上台前把稿子念了五遍，讲的时候还是忘了词。',
  },
  {
    date: '11 · 现在',
    title: '周三下午没课',
    desc: '现在知道周三下午没课，可以去实验室；其他时间还是乱。',
  },
]

export const clubs = [
  {
    name: '计算机协会',
    role: '成员',
    desc: '每周有一次分享会，听学长讲竞赛和项目。暂时还听不太懂，但每次都能记下几个新名词。',
  },
  {
    name: 'ACM 集训队',
    role: '旁听',
    desc: '去旁听过一次，看见大家对着屏幕敲得飞快。目前的目标是先做完入门题单。',
  },
]

export const campusNote = {
  title: '两个月记一笔',
  paragraphs: [
    '每天走同一条路，慢慢就认得了。',
    '更完整的一篇写在文章里：《入学两个月》。',
  ],
}
