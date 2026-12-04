export type CodeItem = {
  slug: string
  title: string
  desc: string
  tags: string[]
  date: string
  kind: '练习' | '项目'
  subtitle: string
  readingTime: string
  glyph: string
  paragraphs: string[]
  quote?: string
  code: string
  codeLang: string
  codeCaption: string
}

export const codeItems: CodeItem[] = [
  {
    slug: 'snake',
    title: '贪吃蛇',
    desc: '用 C 语言在控制台写的第一个完整小游戏。键盘输入、蛇身数组、碰撞判断。蛇撞墙判定一开始写反了，蛇会从右边穿到左边；改了两晚才顺。',
    tags: ['C', '控制台'],
    date: '2026.10',
    kind: '项目',
    subtitle: '第一个从头写到尾还能玩的东西',
    readingTime: '约 5 分钟',
    glyph: '蛇',
    paragraphs: [
      'C 语言课上到数组那章，老师让做个能跑起来的小东西。我想了想，做贪吃蛇吧，至少做出来自己还能玩。',
      '控制台里读方向键是个麻烦。scanf 要按回车，玩起来根本来不及。后来查到 conio.h 里的 getch，按一下就返回。这个头文件在 Windows 上能用，换个系统就不行，我当时也没管。',
      '蛇身我用两个数组存坐标，x 和 y 各一个。每走一步，后面的格子依次挪到前面，再把新头算出来。尾部的格子要擦掉，不然蛇会越走越长。吃到食物的时候就不擦，蛇自然长一格，这个办法挺省事。',
      '卡住的是撞墙。我把边界判断写成了 nextX == WIDTH，正好等于宽度的时候才判死，可坐标是从 0 数到 WIDTH-1 的。结果蛇走到边缘那一刻没反应，下一帧 nextX 变成 WIDTH，再下一帧从 0 冒出来，看着就像从右墙穿到了左边。',
      '查的时候我在每次循环里打印 nextX，看着它从 29 跳到 30，又从 30 跳到 0，才发现是判断写错。改成 >= 就好了。为这个改了两晚，其实就一行。',
      '现在回头看，分数和速度控制写得很糙。速度靠 Sleep 固定毫秒数，吃几个食物也不会加快。但那是我第一个从头写到尾能玩的东西，当时通关自己写的游戏，挺高兴。',
    ],
    quote: '蛇从右边穿到左边那次，我盯着屏幕看了半天，还以为是显示出了毛病。',
    codeLang: 'c',
    codeCaption: '贪吃蛇 · 控制台完整版（Windows）',
    code: `#include <stdio.h>
#include <conio.h>
#include <windows.h>
#include <time.h>
#include <stdlib.h>

#define WIDTH  30
#define HEIGHT 20
#define MAXLEN 200

int x[MAXLEN], y[MAXLEN], len = 3;
int fx, fy, dx = 1, dy = 0;
int score = 0, over = 0;
char board[HEIGHT][WIDTH];

void setup(void)
{
    int i;
    srand((unsigned)time(NULL));
    for (i = 0; i < len; i++) {
        x[i] = 10 - i;
        y[i] = 10;
    }
    fx = 20;
    fy = 10;
}

void step(void)
{
    int i, nextX, nextY;

    nextX = x[0] + dx;
    nextY = y[0] + dy;

    /* 这里原来写的是 == WIDTH，漏掉越界那一帧，
       蛇就从右墙穿到左边去了 */
    if (nextX < 0 || nextX >= WIDTH ||
        nextY < 0 || nextY >= HEIGHT) {
        over = 1;
        return;
    }

    for (i = 0; i < len; i++) {
        if (x[i] == nextX && y[i] == nextY) {
            over = 1;
            return;
        }
    }

    /* 整条蛇往后挪一格 */
    for (i = len; i > 0; i--) {
        x[i] = x[i - 1];
        y[i] = y[i - 1];
    }
    x[0] = nextX;
    y[0] = nextY;

    if (nextX == fx && nextY == fy) {
        /* 没擦尾部那一格，蛇就长了一节 */
        len++;
        score += 10;
        do {
            fx = rand() % WIDTH;
            fy = rand() % HEIGHT;
        } while (fx == x[0] && fy == y[0]);
    }
}

void input(void)
{
    /* 方向键读进来是两个字节：224 后面跟 72/80/75/77 */
    int c = _getch();
    if (c != 224) return;
    c = _getch();
    if (c == 72 && dy != 1)  { dx = 0; dy = -1; }
    if (c == 80 && dy != -1) { dx = 0; dy = 1;  }
    if (c == 75 && dx != 1)  { dx = -1; dy = 0; }
    if (c == 77 && dx != -1) { dx = 1;  dy = 0; }
}

void draw(void)
{
    int i, r, c;
    system("cls");
    for (r = 0; r < HEIGHT; r++) {
        for (c = 0; c < WIDTH; c++) board[r][c] = ' ';
    }
    board[fy][fx] = '*';
    for (i = 0; i < len; i++) board[y[i]][x[i]] = (i == 0) ? '@' : 'o';

    for (r = 0; r < HEIGHT; r++) {
        for (c = 0; c < WIDTH; c++) putchar(board[r][c]);
        putchar('\\n');
    }
    printf("score: %d\\n", score);
}

int main(void)
{
    setup();
    while (!over) {
        if (_kbhit()) input();
        step();
        draw();
        Sleep(120);
    }
    printf("game over, score = %d\\n", score);
    return 0;
}`,
  },
  {
    slug: 'cli-ledger',
    title: '命令行记账本',
    desc: '用 C 写了个记账本，txt 存数据，按月份查。界面很丑，但我自己每天都在用；月底能查出钱花哪了。',
    tags: ['C', '文件 IO'],
    date: '2026.11',
    kind: '项目',
    subtitle: '黑框框里敲两下，比打开手机点五下还快',
    readingTime: '约 4 分钟',
    glyph: '账',
    paragraphs: [
      '记账这件事我坚持过好几次，用手机 App 总是记两天就忘。后来 C 语言学文件操作，我就想干脆自己写一个。',
      '数据存成 txt，一行一笔：日期、类别、金额、备注，用空格分开。打开文件时用 a+ 模式，追加和查看都走同一个入口，省得管两个文件指针。',
      '界面就是 while 循环加 switch。输入 1 记账，2 按月查，3 退出。丑是丑，但我现在每天开一个黑框框敲两下就行，比摸出手机点五下还快。',
      '踩过一次坑：备注我一开始用 %s 读，结果备注里带空格就只存了前半截。改成 fgets 读整行，再自己拆字段，才正常。C 的字符串处理就是这样，看着简单，边界全是坑。',
      '按月查是比对每行日期的前七位，也就是 2026-11 这种。用 strncmp 比，不用先转成数字，省事。查出来顺手把金额加起来，就是那个月的总开销。',
      '现在月底能查出来钱花哪了。大部分是吃饭，偶尔是书。这个程序没什么技术含量，但它是我少数几个真的每天在用的东西。',
    ],
    quote: '写给自己用的东西，界面丑点没关系，顺手就行。',
    codeLang: 'c',
    codeCaption: '命令行记账本 · 完整版',
    code: `#include <stdio.h>
#include <string.h>

#define FILE_NAME "ledger.txt"
#define LINE_LEN  256

void add_record(void)
{
    FILE *fp = fopen(FILE_NAME, "a+");
    char date[16], cat[32], note[128];
    double amount;

    if (!fp) { printf("打不开文件\\n"); return; }

    printf("日期(2026-11-25): ");
    scanf("%15s", date);
    printf("类别(吃饭/书/其他): ");
    scanf("%31s", cat);
    printf("金额: ");
    scanf("%lf", &amount);
    printf("备注: ");
    getchar();                 /* 吃掉 scanf 留下的换行 */
    fgets(note, sizeof(note), stdin);
    note[strcspn(note, "\\n")] = '\\0';   /* 去掉行尾换行 */

    fprintf(fp, "%s %s %.2f %s\\n", date, cat, amount, note);
    fclose(fp);
    printf("记下了。\\n");
}

void query_month(void)
{
    FILE *fp = fopen(FILE_NAME, "r");
    char line[LINE_LEN], month[16];
    double total = 0.0;

    if (!fp) { printf("还没有记录\\n"); return; }

    printf("查哪个月(2026-11): ");
    scanf("%15s", month);

    while (fgets(line, sizeof(line), fp)) {
        char date[16], cat[32], note[128];
        double amount;
        /* 用空格拆一行；%127[^\\n] 允许备注里有空格 */
        if (sscanf(line, "%15s %31s %lf %127[^\\n]",
                   date, cat, &amount, note) == 4) {
            if (strncmp(date, month, 7) == 0) {
                printf("%s  %-8s  %8.2f  %s\\n", date, cat, amount, note);
                total += amount;
            }
        }
    }
    printf("合计: %.2f\\n", total);
    fclose(fp);
}

int main(void)
{
    int choice;
    while (1) {
        printf("\\n--- 1 记账  2 按月查  3 退出 ---\\n");
        printf("选一个: ");
        if (scanf("%d", &choice) != 1) break;
        if (choice == 1) add_record();
        else if (choice == 2) query_month();
        else if (choice == 3) break;
        else printf("没这个选项\\n");
    }
    return 0;
}`,
  },
  {
    slug: 'personal-site',
    title: '这个个人站',
    desc: '你正在看的这个站。第一次用 Vite + React + TypeScript；颜色、字号、间距都做成变量，改一处全站跟着变。',
    tags: ['React', 'TypeScript', 'Vite'],
    date: '2026.11',
    kind: '项目',
    subtitle: '第一次用组件写页面，踩的坑比想象中多',
    readingTime: '约 6 分钟',
    glyph: '站',
    paragraphs: [
      '这个站是我第一次用 React 和 TypeScript。之前写一个页面就是一个 html 文件从头写到尾，换成组件之后有段时间不太适应。',
      '动手前我存了十几个站的截图，有出版社、字体厂和设计师个人站。量了一下，正文宽度大多在 33 到 48rem 之间，强调色只用一个。我就照着这个把令牌定下来。',
      '颜色、字号、间距都写成 CSS 变量。后来要把强调色调成橄榄绿，真的只改了一行，全站跟着变。这一点比我想的省事。',
      '写到第三个页面，同一张卡片我复制了三遍，才明白为什么要拆组件。拆完以后再加页面，直接复用就行。现在回头看，早该拆。',
      '部署后遇到一个怪问题：从首页点进文章没事，直接刷新文章地址就白屏。静态托管找不到那个路径对应的文件。后来加了 404 回退页，构建时再给每个路由生成一份带独立 meta 的 html，才算解决。',
      '这个站还在改。关于页那块折腾了很久，从一张照片换成真的三维模型，中间踩的坑比写页面本身还多。',
    ],
    quote: '改一处全站跟着变，这件事上瘾。',
    codeLang: 'css',
    codeCaption: '设计令牌 + 组件用法（节选）',
    code: `/* src/styles/tokens.css */
:root {
  --paper:   #f6f1e9;
  --paper-2: #efe8dd;
  --ink:     #292522;
  --ink-soft:#6f6662;
  --accent:  #496631;   /* 想换风格，改这一行就够 */
  --border:  #d3c8c3;

  --step-0:  1rem;
  --step-1:  1.2rem;
  --wrap:    1128px;
  --ease-out: cubic-bezier(.2,.7,.2,1);
}

/* 卡片组件：所有页面复用同一套 */
.work-card {
  padding: 1.1rem 1.2rem;
  background: var(--paper-2);
  border: 1px solid var(--border);
  transition: transform .2s var(--ease-out);
}
.work-card:hover { transform: translateY(-2px); }

/* src/pages/Code.tsx 里的用法 */
// {items.map(item => <WorkCard key={item.slug} {...item} />)}`,
  },
  {
    slug: 'pta-practice',
    title: 'PTA 练习记录',
    desc: '从最基础的顺序结构，到数组和函数。错题主要集中在字符串处理和递归。递归题现在还是靠看答案。',
    tags: ['C', '练习'],
    date: '持续中',
    kind: '练习',
    subtitle: '同一个错误能连着错三道题',
    readingTime: '约 4 分钟',
    glyph: '练',
    paragraphs: [
      'PTA 是学校用来交编程作业的平台。题目从顺序结构开始，提交完立刻知道对不对，这点挺好，不用等老师批。',
      '前面几十题写得挺顺，到字符串就卡住了。字符数组要留一个位置给字符串结尾，我忘了，输出后面跟着一串乱码。还有 scanf 和 gets 混用，缓冲区里留了个换行，下一次读入直接跳过，查了好久才想到是这个问题。',
      '递归题现在还是看答案。我能看懂别人写的汉诺塔，自己从零写就卡在函数名那一行。老师说先画调用栈，我画了，画到第三层就乱了。',
      '最近在练字符串反转和阶乘，都是短题。写不出来就照着答案敲一遍，隔天再默写。笨办法，但确实记住了一点。',
      '错题我没整理成文档，就写在草稿本上。翻回去看，同一个错误能连着错三道题，说明第一次就没真弄懂。',
    ],
    quote: '还是得默写，看一遍根本记不住。',
    codeLang: 'c',
    codeCaption: '递归练习 · 三道短题',
    code: `#include <stdio.h>

/* 1. 阶乘 */
long fact(int n)
{
    if (n <= 1) return 1;
    return n * fact(n - 1);
}

/* 2. 汉诺塔：把 n 个盘子从 a 借 b 搬到 c */
void hanoi(int n, char a, char b, char c)
{
    if (n == 0) return;
    hanoi(n - 1, a, c, b);
    printf("%d: %c -> %c\\n", n, a, c);
    hanoi(n - 1, b, a, c);
}

/* 3. 反转字符串：两头往中间走 */
void reverse(char s[])
{
    int i = 0, j;
    char t;
    while (s[i] != '\\0') i++;
    j = i - 1;
    i = 0;
    while (i < j) {
        t = s[i]; s[i] = s[j]; s[j] = t;
        i++; j--;
    }
}

int main(void)
{
    char s[] = "hello";
    printf("5! = %ld\\n", fact(5));
    hanoi(3, 'A', 'B', 'C');
    reverse(s);
    printf("%s\\n", s);
    return 0;
}`,
  },
  {
    slug: 'hcia-lab',
    title: 'HCIA 拓扑实验',
    desc: '在模拟器里练 VLAN 和静态路由；书上的拓扑图能 ping 通。VLAN 配错那次，广播域一直不通。',
    tags: ['网络', 'HCIA'],
    date: '持续中',
    kind: '练习',
    subtitle: '命令敲完，别忘了看一眼端口状态',
    readingTime: '约 4 分钟',
    glyph: '网',
    paragraphs: [
      'HCIA 的网络部分光看书很抽象。我在模拟器里搭了个最基础的拓扑：两台 PC、一台交换机、一台路由器。',
      '第一次 ping 不通，网关填成了交换机地址。包出门要先找网关，填错了就出不去。改过来之后四个包全通，延迟 0 毫秒。',
      '第二次是 VLAN。我把线连上了，但没把端口划进对应的 VLAN，广播域根本不通。命令敲完要看一眼端口状态，不能想当然。',
      '静态路由那次是下一跳写成了自己的接口地址。路由表里有这条，但包还是丢。后来用 display ip routing-table 一行行看才找到。',
      '模拟器在笔记本上跑起来风扇挺响，我把内存调小了一点才顺。现在还在练，还没考。',
    ],
    quote: '路由表里有，不等于路是通的。',
    codeLang: 'text',
    codeCaption: 'eNSP / VRP 配置命令（节选）',
    code: `# 交换机：把端口划进 VLAN 10
system-view
vlan 10
interface GigabitEthernet0/0/1
 port link-type access
 port default vlan 10
quit

# 路由器：接口地址与静态路由
system-view
interface GigabitEthernet0/0/0
 ip address 192.168.10.254 255.255.255.0
undo shutdown
quit

# 下一跳要写对端地址，别写自己
ip route-static 192.168.20.0 255.255.255.0 192.168.10.1

# 排查时常用
display ip interface brief
display ip routing-table
ping -a 192.168.10.254 192.168.20.1`,
  },
]

export const codeSnippet = {
  label: '这段代码我盯了很久',
  caption: '贪吃蛇里判断撞墙的那几行',
  code: `if (nextX < 0 || nextX >= WIDTH ||
    nextY < 0 || nextY >= HEIGHT) {
    gameOver = 1;
}
// 边界条件写错的时候，蛇会从右边穿到左边；改完就正常了。`,
}

export function getCodeItem(slug?: string) {
  return codeItems.find((item) => item.slug === slug)
}

export function getCodeAdjacent(slug: string) {
  const i = codeItems.findIndex((item) => item.slug === slug)
  return {
    prev: i > 0 ? codeItems[i - 1] : undefined,
    next: i >= 0 && i < codeItems.length - 1 ? codeItems[i + 1] : undefined,
  }
}
