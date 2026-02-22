export function getConfig(config) {
  return import.meta.env[`VITE_${config}`];
}
//返回键名右侧的值
//比如token，这里return的就是"sb-ouscnlxnovncibqqxkru-auth-token"字符串
