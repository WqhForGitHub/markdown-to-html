// 类型声明文件，用于 markdown 相关插件
declare module 'markdown-it-footnote' {
  import { PluginSimple } from 'markdown-it';
  const plugin: PluginSimple;
  export default plugin;
}

declare module 'markdown-it-table-of-contents' {
  import { PluginSimple } from 'markdown-it';
  const plugin: PluginSimple;
  export default plugin;
}