import MarkdownIt from "markdown-it";
import markdownItFootnote from "markdown-it-footnote";
import markdownItTocDoneRight from "markdown-it-table-of-contents";
import hljs from "highlight.js";

/**
 * Markdown 转 HTML 完整版本
 * @param markdown - Markdown 字符串
 * @returns HTML 字符串
 */
export function markdownToHtmlFull(markdown: string): string {
  const md: MarkdownIt = new MarkdownIt({
    html: true, // 支持 HTML 标签
    linkify: true, // 自动识别 URL
    typographer: true, // 优化引号、破折号等
    highlight: function (str: string, lang: string): string {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return `<pre class="hljs"><code>${
            hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
          }</code></pre>`;
        } catch (__) {}
      }
      return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`;
    },
  })
    .use(markdownItFootnote) // 支持脚注
    .use(markdownItTocDoneRight); // 支持目录

  // 转换 Markdown
  let html = md.render(markdown);

  // 图片懒加载处理
  html = html.replace(/<img /g, '<img loading="lazy" ');

  // Task list 处理 - 将 [ ] 和 [x] 转换为复选框
  html = html.replace(
    /<li>\s*\[\s*\]\s*/g,
    '<li class="task-list-item"><input type="checkbox" disabled> '
  );
  html = html.replace(
    /<li>\s*\[x\]\s*/gi,
    '<li class="task-list-item"><input type="checkbox" checked disabled> '
  );

  // 表格和代码高亮美化（GitHub 风格）
  const style = `
    <style>
      table { border-collapse: collapse; width: 100%; margin: 1em 0; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background-color: #f6f8fa; }
      tr:nth-child(even) { background-color: #f9f9f9; }
      tr:hover { background-color: #f1f1f1; }
      pre {
        padding: 16px;
        overflow: auto;
        font-size: 85%;
        line-height: 1.45;
        background-color: #f6f8fa;
        border-radius: 6px;
        border: 1px solid #d1d9e0;
      }
      code {
        background: rgba(175,184,193,0.2);
        padding: 0.2em 0.4em;
        margin: 0;
        font-size: 85%;
        border-radius: 6px;
        font-family: SFMono-Regular,Consolas,Liberation Mono,Menlo,Courier,monospace;
      }
      pre code {
        background: transparent;
        padding: 0;
        margin: 0;
        font-size: 100%;
        border-radius: 0;
      }
      blockquote { border-left: 4px solid #d1d9e0; padding-left: 1em; color: #656d76; margin: 1em 0; }
      hr { border: none; border-top: 0.1px solid #d1d9e0; height: 0.1px; margin: 2em 0; color: #d1d9e0; background-color: #d1d9e0; }
      img { max-width: 100%; height: auto; }
      ul, ol { padding-left: 1.5em; margin: 1em 0; }
      li { margin: 0.5em 0; line-height: 1.5; }

      /* Task list checkboxes */
      .task-list-item {
        list-style: none;
        margin-left: -1.5em;
      }
      .task-list-item input[type="checkbox"] {
        margin-right: 0.5em;
        cursor: pointer;
      }
      input[type="checkbox"] {
        width: 16px;
        height: 16px;
        border: 1px solid #d1d9e0;
        border-radius: 3px;
        background-color: #fff;
        cursor: pointer;
        position: relative;
        margin-right: 8px;
      }
      input[type="checkbox"]:checked {
        background-color: #0969da;
        border-color: #0969da;
      }
      input[type="checkbox"]:checked::after {
        content: '✓';
        position: absolute;
        color: white;
        font-size: 12px;
        font-weight: bold;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      /* GitHub 风格代码高亮 */
      .hljs-comment { color: #6a737d; font-style: italic; }
      .hljs-string { color: #032f62; }
      .hljs-number { color: #005cc5; }
      .hljs-keyword { color: #d73a49; }
      .hljs-function { color: #6f42c1; }
      .hljs-operator { color: #d73a49; }
      .hljs-variable { color: #e36209; }
      .hljs-class-name { color: #6f42c1; }
      .hljs-regex { color: #22863a; }
      .hljs-inserted { color: #22863a; }
      .hljs-deleted { color: #b31d28; }
      .hljs-bold { font-weight: bold; }
      .hljs-italic { font-style: italic; }
      .hljs-tag { color: #22863a; }
      .hljs-attr-name { color: #6f42c1; }
      .hljs-attr-value { color: #032f62; }
      .hljs-property { color: #005cc5; }
      .hljs-title { color: #6f42c1; }
      .hljs-params { color: #24292e; }
      .hljs-built_in { color: #e36209; }
      .hljs-literal { color: #005cc5; }
    </style>
  `;

  return style + html;
}
