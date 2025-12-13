interface ListItem {
  text: string;
  level: number;
  type: "ul" | "ol";
  isTask?: boolean;
  checked?: boolean;
}

interface RenderElement {
  type: string;
  props: Record<string, unknown>;
  html?: string;
  key?: string;
}

const cn = (...classes: (string | boolean | undefined)[]) => {
  return classes.filter(Boolean).join(" ");
};

const processInlineMarkdown = (text: string): string => {
  let processed = text;

  // 粗体
  processed = processed.replace(
    /\*\*\*(.+?)\*\*\*/g,
    "<strong><em>$1</em></strong>"
  );
  processed = processed.replace(
    /\*\*(.+?)\*\*/g,
    '<strong class="font-semibold">$1</strong>'
  );

  // 斜体
  processed = processed.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');
  processed = processed.replace(/_(.+?)_/g, '<em class="italic">$1</em>');

  // 删除线
  processed = processed.replace(
    /~~(.+?)~~/g,
    '<del class="line-through">$1</del>'
  );

  // 行内代码
  processed = processed.replace(
    /`(.+?)`/g,
    '<code class="bg-muted px-2 py-1 rounded text-sm font-mono">$1</code>'
  );

  // 链接
  processed = processed.replace(
    /\[(.+?)\]$$(.+?)$$/g,
    '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // 图片
  processed = processed.replace(
    /!\[(.+?)\]$$(.+?)$$/g,
    '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-4" />'
  );

  return processed;
};

const renderMarkdown = (text: string): RenderElement[] => {
  const lines = text.split("\n");
  const elements: RenderElement[] = [];

  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeBlockLang = "";
  let inBlockquote = false;
  let blockquoteContent: string[] = [];
  let tableRows: string[][] = [];
  let inTable = false;
  let tableHeaders: string[] = [];
  let listStack: ListItem[] = [];
  let inList = false;

  const flushBlockquote = () => {
    if (blockquoteContent.length > 0) {
      elements.push({
        type: "blockquote",
        props: {
          class:
            "border-l-4 border-primary pl-4 py-2 my-4 italic text-muted-foreground",
        },
        html: blockquoteContent.join(" "),
      });
      blockquoteContent = [];
      inBlockquote = false;
    }
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      const headersHtml = tableHeaders
        .map(
          (header) =>
            `<th class="border border-border px-4 py-2 text-left font-semibold">${header}</th>`
        )
        .join("");

      const rowsHtml = tableRows
        .map(
          (row, i) =>
            `<tr class="${i % 2 === 0 ? "bg-background" : "bg-muted/50"}">
          ${row
            .map(
              (cell) =>
                `<td class="border border-border px-4 py-2">${cell}</td>`
            )
            .join("")}
        </tr>`
        )
        .join("");

      elements.push({
        type: "div",
        props: {
          class: "overflow-x-auto my-4",
        },
        html: `
          <table class="min-w-full border-collapse border border-border">
            <thead>
              <tr class="bg-muted">${headersHtml}</tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        `,
      });

      tableRows = [];
      tableHeaders = [];
      inTable = false;
    }
  };

  const renderNestedList = (
    items: ListItem[],
    startIndex: number,
    currentLevel: number
  ): string => {
    const children: string[] = [];
    let i = startIndex;

    while (i < items.length) {
      const item = items[i];
      if (!item || item.level < currentLevel) break;

      if (item.level === currentLevel) {
        const nextItem = items[i + 1];
        const hasChildren =
          i + 1 < items.length &&
          nextItem !== undefined &&
          nextItem.level > currentLevel;

        if (hasChildren) {
          const nestedList = renderNestedList(items, i + 1, currentLevel + 1);
          children.push(`
            <li class="text-foreground leading-relaxed">
              ${
                item.isTask
                  ? `
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    ${item.checked ? "checked" : ""}
                    readonly
                    class="mt-1 h-4 w-4 rounded border-border"
                  />
                  <span>${processInlineMarkdown(item.text)}</span>
                </label>
              `
                  : `<span>${processInlineMarkdown(item.text)}</span>`
              }
              ${nestedList}
            </li>
          `);

          // 跳过已处理的子项
          while (i + 1 < items.length) {
            const nextItem = items[i + 1];
            if (nextItem === undefined || nextItem.level <= currentLevel) break;
            i++;
          }
        } else {
          children.push(`
            <li class="text-foreground leading-relaxed">
              ${
                item.isTask
                  ? `
                <label class="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    ${item.checked ? "checked" : ""}
                    readonly
                    class="mt-1 h-4 w-4 rounded border-border"
                  />
                  <span>${processInlineMarkdown(item.text)}</span>
                </label>
              `
                  : `<span>${processInlineMarkdown(item.text)}</span>`
              }
            </li>
          `);
        }
        i++;
      } else {
        break;
      }
    }

    const startItem = items[startIndex];
    if (!startItem) return "";

    const ListTag = startItem.type === "ol" ? "ol" : "ul";
    let listStyleType = "";

    if (ListTag === "ul" && !startItem.isTask) {
      if (currentLevel === 0) {
        listStyleType = "list-disc";
      } else if (currentLevel === 1) {
        listStyleType = "[&>li]:list-[circle]";
      } else if (currentLevel === 2) {
        listStyleType = "[&>li]:list-[square]";
      } else {
        listStyleType = "list-disc";
      }
    }

    const listClass = cn(
      "space-y-2 my-2",
      currentLevel === 0 ? "ml-6" : "ml-6",
      startItem.isTask
        ? "list-none -ml-6"
        : ListTag === "ol"
        ? "list-decimal"
        : listStyleType
    );

    return `<${ListTag} class="${listClass}">${children.join("")}</${ListTag}>`;
  };

  const flushList = () => {
    if (listStack.length === 0) return;

    const listHtml = renderNestedList(listStack, 0, 0);
    elements.push({
      type: "div",
      props: {
        innerHTML: listHtml,
      },
    });

    listStack = [];
    inList = false;
  };

  lines.forEach((line, index) => {
    // 代码块
    if (line.startsWith("```")) {
      flushList();
      flushBlockquote();
      flushTable();

      if (inCodeBlock) {
        elements.push({
          type: "pre",
          props: {
            class:
              "bg-muted p-4 rounded-lg overflow-x-auto my-4 border border-border",
          },
          html: `<code class="text-sm font-mono ${codeBlockLang}">${codeBlockContent.join(
            "\n"
          )}</code>`,
        });
        codeBlockContent = [];
        inCodeBlock = false;
      } else {
        codeBlockLang = line.slice(3).trim();
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      return;
    }

    // 表格
    if (line.includes("|") && line.trim().startsWith("|")) {
      flushList();
      flushBlockquote();

      const cells = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());

      if (!inTable && cells.length > 0) {
        tableHeaders = cells;
        inTable = true;
      } else if (inTable && !line.includes("---")) {
        tableRows.push(cells);
      }
      return;
    } else if (inTable) {
      flushTable();
    }

    // 引用块
    if (line.startsWith(">")) {
      flushList();
      flushTable();
      blockquoteContent.push(line.slice(2));
      inBlockquote = true;
      return;
    } else if (inBlockquote) {
      flushBlockquote();
    }

    // 标题
    if (line.match(/^#{1,6}\s/)) {
      flushList();
      flushBlockquote();
      flushTable();

      const level = line.match(/^#+/)?.[0].length ?? 1;
      const text = line.replace(/^#+\s/, "");
      const className =
        level === 1
          ? "text-3xl font-bold mt-8 mb-4 text-foreground scroll-mt-20"
          : level === 2
          ? "text-2xl font-bold mt-6 mb-3 text-foreground scroll-mt-20"
          : level === 3
          ? "text-xl font-semibold mt-5 mb-2 text-foreground scroll-mt-20"
          : "text-lg font-semibold mt-4 mb-2 text-foreground scroll-mt-20";

      elements.push({
        type: `h${level}`,
        props: {
          id: `heading-${index}`,
          class: className,
        },
        html: text,
      });
    }
    // 水平线
    else if (line.match(/^(---|\*\*\*|___)$/)) {
      flushList();
      flushBlockquote();
      flushTable();

      elements.push({
        type: "hr",
        props: {
          class: "my-8 border-border",
        },
      });
    }
    // 无序列表
    else if (line.match(/^\s*[-*+]\s/)) {
      flushBlockquote();
      flushTable();

      const indentMatch = line.match(/^(\s*)[-*+]\s/);
      const indent = indentMatch?.[1]?.length ?? 0;
      const level = Math.floor(indent / 2);
      let text = line.trim().replace(/^[-*+]\s/, "");

      const taskMatch = text.match(/^\[([ x])\]\s(.*)/);
      if (taskMatch && taskMatch[1]) {
        const checked = taskMatch[1] === "x";
        text = taskMatch[2] ?? "";
        listStack.push({ text, level, type: "ul", isTask: true, checked });
      } else {
        listStack.push({ text, level, type: "ul" });
      }
      inList = true;
    }
    // 有序列表
    else if (line.match(/^\s*\d+\.\s/)) {
      flushBlockquote();
      flushTable();

      const indentMatch = line.match(/^(\s*)\d+\.\s/);
      const indent = indentMatch?.[1]?.length ?? 0;
      const level = Math.floor(indent / 3);
      const text = line.trim().replace(/^\d+\.\s/, "");

      listStack.push({ text, level, type: "ol" });
      inList = true;
    }
    // 空行
    else if (line.trim() === "") {
      if (inList) {
        // 不立即清空列表，允许列表项之间有空行
        return;
      }
      flushList();
      flushBlockquote();
      flushTable();

      if (elements.length > 0) {
        elements.push({
          type: "div",
          props: {
            class: "h-4",
          },
        });
      }
    }
    // 段落
    else {
      flushList();
      flushBlockquote();
      flushTable();

      elements.push({
        type: "p",
        props: {
          class: "text-foreground leading-relaxed mb-4",
        },
        html: processInlineMarkdown(line),
      });
    }
  });

  flushList();
  flushBlockquote();
  flushTable();

  return elements;
};

// markdown 转成 html
export const renderedHtml = (markdownStr: string) => {
  const elements = renderMarkdown(markdownStr);
  return elements
    .map((element) => {
      if (!element.type) return "";

      const attrs = Object.entries(element.props ?? {})
        .filter(([, value]) => value !== undefined && value !== null)
        .map(([key, value]) => {
          // 跳过 innerHTML 属性，它不应该作为 HTML 属性
          if (key === "innerHTML") return "";
          return `${key}="${String(value)}"`;
        })
        .filter(Boolean)
        .join(" ");

      // 优先使用 innerHTML，其次是 html
      const content = element.props?.innerHTML || element.html || "";

      if (element.type === "div" && element.props?.innerHTML) {
        return `<div ${attrs}>${content}</div>`;
      } else if (content) {
        return `<${element.type} ${attrs}>${content}</${element.type}>`;
      } else {
        return attrs ? `<${element.type} ${attrs} />` : `<${element.type} />`;
      }
    })
    .join("");
};
