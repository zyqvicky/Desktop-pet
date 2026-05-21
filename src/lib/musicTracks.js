// 在 public/music/ 放入 mp3 后，把文件加到这里。
// src 写相对 public 的路径，渲染时通过 assetUrl 自动适配 dev / 打包环境。
// 列表为空时，听音乐菜单项会被禁用并提示。
export const MUSIC_TRACKS = [
  { src: '/music/耀斑.mp3', title: '耀斑' },
];
