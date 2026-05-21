// 让所有 public/ 下的资源路径在 dev (BASE_URL='/') 和打包 (BASE_URL='./') 都能正确解析。
// Vite `base: './'` 已配置，这里只是把字符串路径包一层。
export const assetUrl = (relPath) =>
  `${import.meta.env.BASE_URL}${relPath.replace(/^\//, '')}`;
