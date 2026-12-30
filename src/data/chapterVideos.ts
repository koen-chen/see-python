export interface ChapterVideoMeta {
  chapterId: number;
  src: string;
  title: string;
  subtitle: string;
  durationLabel: string;
}

export const CHAPTER_VIDEOS: Record<number, ChapterVideoMeta> = {
  1: {
    chapterId: 1,
    src: `./videos/ch01/index.html?v=${__ASSET_VER__}`,
    title: '第 01 章 · 面包店动画导学',
    subtitle: 'print() · 变量标签 · 算术联动 · NameError 与 # 注释',
    durationLabel: '01:21',
  },
};
