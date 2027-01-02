export interface ChapterVideoPart {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  src: string;
  srcWide?: string;
}

export interface ChapterVideoMeta {
  chapterId: number;
  title: string;
  subtitle: string;
  durationLabel: string;
  aspect?: '9/16' | '16/9';
  parts: ChapterVideoPart[];
}

export const CHAPTER_VIDEOS: Record<number, ChapterVideoMeta> = {
  1: {
    chapterId: 1,
    title: '第 01 章 · 面包店动画导学',
    subtitle: 'print() 逐行输出 · 英文符号 · 变量贴标签 · 独立留底 · # 注释',
    durationLabel: '上+下 · 07:27',
    aspect: '16/9',
    parts: [
      {
        id: 'ch01-part1',
        tabLabel: '上集 · 04:27',
        title: '第 01 课（上）· 初识 Python：输出与变量',
        subtitle: 'print() 逐行与同行输出 · 英文引号/半角避坑 · 变量贴标签 · NameError',
        durationLabel: '04:27',
        src: `./videos/ch01/part1/index.html?v=${__ASSET_VER__}`,
        srcWide: `./videos/ch01/part1/index_16x9.html?v=${__ASSET_VER__}`,
      },
      {
        id: 'ch01-part2',
        tabLabel: '下集 · 03:00',
        title: '第 01 课（下）· 变量改值、留底与注释 #',
        subtitle: '重新赋值 · old_price = price 独立留底不联动 · 执行顺序 · # 注释实战',
        durationLabel: '03:00',
        src: `./videos/ch01/part2/index.html?v=${__ASSET_VER__}`,
        srcWide: `./videos/ch01/part2/index_16x9.html?v=${__ASSET_VER__}`,
      },
    ],
  },
  2: {
    chapterId: 2,
    title: '第 02 章 · 24 小时便利店动画导学',
    subtitle: '+ - * / 四则运算 · 小数 float · 除零与类型报错 · // % ** · 复合赋值与优先级',
    durationLabel: '上+下 · 04:50',
    aspect: '16/9',
    parts: [
      {
        id: 'ch02-part1',
        tabLabel: '上集 · 02:15',
        title: '第 02 课（上）· 四则运算、小数与两类报错',
        subtitle: '乘 * 除 / 算总价找零 · / 必出 float 小数 · ZeroDivisionError · TypeError',
        durationLabel: '02:15',
        src: `./videos/ch02/part1/index.html?v=${__ASSET_VER__}`,
        srcWide: `./videos/ch02/part1/index_16x9.html?v=${__ASSET_VER__}`,
      },
      {
        id: 'ch02-part2',
        tabLabel: '下集 · 02:35',
        title: '第 02 课（下）· 整除、取余、乘方与优先级',
        subtitle: '// 整除（向下取整）· % 取余 · ** 乘方 · += -= *= 复合赋值 · 括号 () 优先级',
        durationLabel: '02:35',
        src: `./videos/ch02/part2/index.html?v=${__ASSET_VER__}`,
        srcWide: `./videos/ch02/part2/index_16x9.html?v=${__ASSET_VER__}`,
      },
    ],
  },
};
