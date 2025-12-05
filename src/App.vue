<template>
  <div v-html="html"></div>
</template>

<script setup lang="ts">
import { ref } from "vue";

// 导入 Markdown 转换工具
import { markdownToHtmlFull } from "./utils/markdown";

// 示例用法
const markdown =
  `# Markdown 完整语法示例

## 1. 标题 (Headers)
# 一级标题 H1
## 二级标题 H2
### 三级标题 H3
#### 四级标题 H4
##### 五级标题 H5
###### 六级标题 H6

## 2. 文本格式化 (Text Formatting)

### 强调 (Emphasis)
- **加粗文本** (Bold)
- __加粗文本__ (Bold alternative)
- *斜体文本* (Italic)
- _斜体文本_ (Italic alternative)
- ***粗斜体文本*** (Bold Italic)
- ___粗斜体文本___ (Bold Italic alternative)

### 删除线和下划线
- ~~删除线文本~~ (Strikethrough)
- <u>下划线文本</u> (Underline - HTML)
- <mark>高亮文本</mark> (Highlight - HTML)

### 上标和下标
- H<sub>2</sub>O (下标)
- X<sup>2</sup> (上标)

## 3. 引用 (Blockquotes)

> 这是一个引用块
>
> 可以包含多行
>> 嵌套引用
>>> 三级嵌套

## 4. 列表 (Lists)

### 无序列表 (Unordered Lists)
- 项目 1
- 项目 2
  - 嵌套项目 2.1
  - 嵌套项目 2.2
- 项目 3

使用不同的标记:
* 星号列表
  * 嵌套星号
+ 加号列表
  + 嵌套加号

### 有序列表 (Ordered Lists)
1. 第一项
2. 第二项
   1. 嵌套第一项
   2. 嵌套第二项
3. 第三项

### 任务列表 (Task Lists)
- [x] 已完成的任务
- [ ] 待完成的任务
- [ ] 另一个待完成任务
  - [x] 子任务已完成
  - [ ] 子任务未完成

### 定义列表 (Definition Lists - 扩展语法)
术语 1
: 定义 1

术语 2
: 定义 2
: 定义 2 的第二部分

## 5. 代码 (Code)

### 行内代码
在文本中使用 \`console.log('Hello')\` 来输出内容。

### 代码块 (Fenced Code Blocks)

\`\`\`javascript
// JavaScript 代码示例
function greet(name) {
    console.log(\`Hello, \${name}!\`);
    return \`Welcome, \${name}\`;
}

const result = greet('World');
\`\`\`

\`\`\`python
# Python 代码示例
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print(fibonacci(10))
\`\`\`

\`\`\`typescript
// TypeScript 接口定义
interface User {
    id: number;
    name: string;
    email?: string; // 可选属性
    readonly createdAt: Date; // 只读属性
}

class UserService {
    private users: User[] = [];

    addUser(user: Omit<User, 'id' | 'createdAt'>): User {
        const newUser: User = {
            ...user,
            id: this.users.length + 1,
            createdAt: new Date()
        };
        this.users.push(newUser);
        return newUser;
    }
}
\`\`\`

### 缩进代码块

    // 这是缩进代码块
    function oldStyle() {
        return "使用4个空格缩进";
    }

## 6. 链接 (Links)

### 行内链接
[GitHub](https://github.com)

### 带标题的链接
[GitHub](https://github.com "访问GitHub")

### 相对链接
[关于我们](./about.md)

### 参考链接
[参考链接1][ref1]
[参考链接2][ref2]

[ref1]: https://github.com
[ref2]: https://google.com "Google搜索引擎"

### 自动链接
https://www.example.com
<email@example.com>

### 图片链接
![图片alt文本](https://via.placeholder.com/300x200 "图片标题")

### 带链接的图片
[![GitHub Logo](https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png)](https://github.com)

## 7. 表格 (Tables)

| 对齐方式 | 左对齐 | 居中对齐 | 右对齐 |
|:---------|:-------|:--------:|-------:|
| 内容     | 单元格 |   单元格  |  单元格 |
| 更多内容 | 更多   |   更多    |   更多 |
| 最长内容 | 单元格 |   单元格  |  单元格 |

### 复杂表格
| 功能 | 语法 | 示例 |
|------|------|------|
| 粗体 | \`\*\*文本\*\*\` 或 \`\_\_文本\_\_\` | \*\*粗体\*\* |
| 斜体 | \`\*文本\*\* 或 \`_\|text\|_\` | \*斜体\* |
| 代码 | \\\`代码\\\` | \`console.log()\` |

## 8. 分隔线 (Horizontal Rules)

---

***

___
* * *

## 9. 转义字符 (Escaping)

\\* 这是普通星号
\\# 这是普通井号
\\[ 这是普通方括号
\\( 这是普通圆括号
\\{ 这是普通花括号
\\\\ 这是普通反斜杠

## 10. HTML 标签 (HTML in Markdown)

### 基本HTML
<span style="color: red;">红色文本</span>
<div style="background-color: #f0f0f0; padding: 10px;">
  这是一个带样式的div
</div>

### 表单元素
<input type="text" placeholder="输入框示例" style="padding: 5px; border: 1px solid #ccc;">
<br>
<button style="background-color: #007bff; color: white; padding: 8px 16px; border: none; border-radius: 4px;">按钮</button>

## 11. 脚注 (Footnotes - 扩展语法)

这是一个包含脚注的文本[^1]。

另一个脚注[^note]。

[^1]: 这是第一个脚注的内容。
[^note]: 这是一个命名的脚注，可以包含更详细的说明。

## 12. Emoji (表情符号)

😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🤩 😍 🥰 😘 😗 😚 😙
🎉 🎊 🎈 🎁 🎂 🍰 🍕 🍔 🍟 🥤 🍺 ☕ 🍎 🍊 🍋

## 13. 数学公式 (Math - LaTeX)

行内公式：$E = mc^2$

块级公式：
$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

## 14. 目录 (Table of Contents)

在文档开头添加目录，方便导航。

[TOC]

## 15. 折叠内容 (Details - HTML)

<details>
<summary>点击展开/折叠</summary>

这里是隐藏的内容，点击上面的标题可以显示或隐藏这部分内容。

\`\`\`javascript
// 折叠内容中的代码
console.log("隐藏的代码块");
\`\`\`
</details>

## 16. 高亮 (Highlight - 扩展语法)

==高亮文本== (需要支持Markdown扩展)

## 17. 键盘按键

<kbd>Ctrl</kbd> + <kbd>C</kbd> 复制
<kbd>Enter</kbd> 确认
<kbd>Esc</kbd> 取消

## 18. 标签 (Tags - 自定义)

\`feature\` \`bug\` \`enhancement\` \`documentation\`

---

**恭喜！** 这个示例包含了Markdown的绝大多数语法特性。你可以根据需要调整和扩展这个模板。`;

const html = ref(markdownToHtmlFull(markdown));
console.log(html);
</script>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
