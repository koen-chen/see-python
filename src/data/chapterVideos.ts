export interface ChapterVideoPart {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  src: string;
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
    aspect: '9/16',
    parts: [
      {
        id: 'ch01-part1',
        tabLabel: '上集 · 04:27',
        title: '第 01 课（上）· 初识 Python：输出与变量',
        subtitle: 'print() 逐行与同行输出 · 英文引号/半角避坑 · 变量贴标签 · NameError',
        durationLabel: '04:27',
        src: `./videos/ch01/part1/index.html?v=${__ASSET_VER__}`,
      },
      {
        id: 'ch01-part2',
        tabLabel: '下集 · 03:00',
        title: '第 01 课（下）· 变量改值、留底与注释 #',
        subtitle: '重新赋值 · old_price = price 独立留底不联动 · 执行顺序 · # 注释实战',
        durationLabel: '03:00',
        src: `./videos/ch01/part2/index.html?v=${__ASSET_VER__}`,
      },
    ],
  },
};
