import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeExternalLinks from "rehype-external-links";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula, prism } from "react-syntax-highlighter/dist/esm/styles/prism";
import bear from "~/configs/bear";
import type { BearMdData } from "~/types";

interface ContentProps {
  contentID: string;
  contentURL: string;
}

interface MiddlebarProps {
  items: BearMdData[];
  cur: number;
  setContent: (id: string, url: string, index: number) => void;
}

interface SidebarProps {
  cur: number;
  setMidBar: (items: BearMdData[], index: number) => void;
}

interface BearState extends ContentProps {
  curSidebar: number;
  curMidbar: number;
  midbarList: BearMdData[];
}

const createMarkdownComponents = (dark: boolean) => ({
  code({ node: _node, className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || "");
    const content = String(children).replace(/\n$/, "");
    const isBlock = Boolean(match) || content.includes("\n");
    return isBlock && match ? (
      <SyntaxHighlighter
        style={dark ? dracula : prism}
        language={match[1]}
        PreTag="div"
        {...props}
      >
        {content}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }
});

const Sidebar = ({ cur, setMidBar }: SidebarProps) => (
  <div className="text-c-800 dark:text-white">
    <div className="h-12 pr-3 hstack space-x-3 justify-end opacity-70">
      <span className="i-ph:cloud-slash text-xl" />
      <span className="i-ph:sliders-horizontal text-xl" />
    </div>
    <ul>
      {bear.map((item, index) => (
        <li
          key={`bear-sidebar-${item.id}`}
          className={`pl-6 h-8 hstack cursor-default ${
            cur === index
              ? "bg-red-500 text-white"
              : "bg-transparent hover:bg-black/10 dark:hover:bg-gray-600"
          }`}
          onClick={() => setMidBar(item.md, index)}
        >
          <span className={item.icon} />
          <span className="ml-2">{item.title}</span>
        </li>
      ))}
    </ul>
  </div>
);

const Middlebar = ({ items, cur, setContent }: MiddlebarProps) => (
  <ul>
    {items.map((item: BearMdData, index: number) => (
      <li
        key={`bear-midbar-${item.id}`}
        className={`flex flex-col cursor-default border-l-2 border-b border-b-c-300/60 py-3 pr-3 ${
          cur === index
            ? "border-l-red-500 bg-white dark:bg-gray-900"
            : "border-l-transparent bg-transparent"
        } hover:(bg-white dark:bg-gray-900)`}
        onClick={() => setContent(item.id, item.file, index)}
      >
        <div className="flex items-start">
          <div className="mt-0.5 w-10 shrink-0 vstack text-c-500">
            <span className={item.icon} />
          </div>
          <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
            <span className="font-bold text-sm leading-snug text-gray-900 dark:text-gray-100 break-words">
              {item.title}
            </span>
            {item.link && (
              <a
                className="shrink-0 mt-0.5 opacity-75 hover:opacity-100"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Open project link"
              >
                <span className="i-ph:link text-c-500" />
              </a>
            )}
          </div>
        </div>
        <p className="ml-10 mt-1.5 text-xs leading-relaxed text-c-500 whitespace-normal break-words">
          {item.excerpt}
        </p>
      </li>
    ))}
  </ul>
);

const getRepoBaseURL = (url: string): string => {
  const idx = url.lastIndexOf("/");
  return idx !== -1 ? url.slice(0, idx + 1) : url;
};

const fixImageURL = (text: string, contentURL: string): string => {
  let result = text.replace(/&nbsp;/g, " ");
  if (contentURL.includes("raw.githubusercontent.com")) {
    const repoBase = getRepoBaseURL(contentURL);

    // Fix relative markdown image links ![alt](path)
    result = result.replace(/!\[([^\]]*)\]\(([^)\s]+)([^)]*)\)/g, (full, alt, rawUrl, rest) => {
      if (/^(https?:|\/\/|data:)/i.test(rawUrl)) return full;
      const cleanPath = rawUrl.replace(/^\.\//, "");
      return `![${alt}](${repoBase}${cleanPath}${rest})`;
    });
  }
  return result;
};

const Content = ({ contentID, contentURL }: ContentProps) => {
  const [storeMd, setStoreMd] = useState<{ [key: string]: string }>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const dark = useStore((state) => state.dark);

  const components = useMemo(() => createMarkdownComponents(dark), [dark]);

  useEffect(() => {
    if (storeMd[contentID]) {
      setErrorMsg(null);
      return;
    }

    const controller = new AbortController();
    setErrorMsg(null);

    fetch(contentURL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unable to load document (${response.status})`);
        }
        return response.text();
      })
      .then((text) => {
        const processed = fixImageURL(text, contentURL);
        setStoreMd((prev) => ({ ...prev, [contentID]: processed }));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          setErrorMsg("Unable to load this note right now. Check your connection and try again.");
        }
      });

    return () => controller.abort();
  }, [contentID, contentURL, storeMd]);

  return (
    <div className="markdown w-2/3 mx-auto px-2 py-6 text-c-700 select-text">
      {errorMsg ? (
        <div className="text-sm text-c-500 py-8 text-center">{errorMsg}</div>
      ) : (
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[
            rehypeKatex,
            [rehypeExternalLinks, { target: "_blank", rel: "noopener noreferrer" }]
          ]}
          components={components}
        >
          {storeMd[contentID] ?? "Loading..."}
        </ReactMarkdown>
      )}
    </div>
  );
};

const Bear = () => {
  const firstGroup = bear[0];
  const firstMd = firstGroup?.md[0];

  const [state, setState] = useState<BearState>({
    curSidebar: 0,
    curMidbar: 0,
    midbarList: firstGroup?.md ?? [],
    contentID: firstMd?.id ?? "",
    contentURL: firstMd?.file ?? ""
  });

  const setMidBar = (items: BearMdData[], index: number) => {
    if (!items.length) return;
    setState({
      curSidebar: index,
      curMidbar: 0,
      midbarList: items,
      contentID: items[0].id,
      contentURL: items[0].file
    });
  };

  const setContent = (id: string, url: string, index: number) => {
    setState((prev) => ({
      ...prev,
      curMidbar: index,
      contentID: id,
      contentURL: url
    }));
  };

  return (
    <div className="bear font-avenir flex h-full">
      <div className="w-44 overflow-auto" style={{ background: "var(--lg-bg-tinted)", backdropFilter: "var(--lg-blur-menu)" }}>
        <Sidebar cur={state.curSidebar} setMidBar={setMidBar} />
      </div>
      <div className="w-72 shrink-0 overflow-auto bg-gray-50 dark:bg-gray-800 border-r border-c-300">
        <Middlebar items={state.midbarList} cur={state.curMidbar} setContent={setContent} />
      </div>
      <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-800">
        <Content contentID={state.contentID} contentURL={state.contentURL} />
      </div>
    </div>
  );
};

export default Bear;
