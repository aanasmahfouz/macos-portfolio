import { Editor, rootCtx, defaultValueCtx } from "@milkdown/core";
import { Milkdown, MilkdownProvider, useEditor } from "@milkdown/react";
import { commonmark } from "@milkdown/preset-commonmark";
import { gfm } from "@milkdown/preset-gfm";
import { history } from "@milkdown/plugin-history";
import { listener, listenerCtx } from "@milkdown/plugin-listener";
import { useStore } from "~/stores";

const MilkdownEditor = () => {
  const typoraMd = useStore((state) => state.typoraMd);
  const setTyporaMd = useStore((state) => state.setTyporaMd);

  useEditor((root) =>
    Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root);
        ctx.set(defaultValueCtx, typoraMd);
        ctx
          .get(listenerCtx)
          .mounted((mountedCtx) => {
            const wrapper = mountedCtx.get(rootCtx) as HTMLDivElement;
            const editor = wrapper.querySelector(
              ".editor[role='textbox']"
            ) as HTMLDivElement | null;
            wrapper.onclick = () => editor?.focus();
          })
          .destroy((destroyCtx) => {
            const wrapper = destroyCtx.get(rootCtx) as HTMLDivElement | null;
            if (wrapper) wrapper.onclick = null;
          })
          .markdownUpdated((_, markdown) => setTyporaMd(markdown));

        root.classList.add(
          "typora",
          "bg-white",
          "dark:bg-gray-800",
          "text-c-700",
          "h-full",
          "overflow-y-scroll"
        );
      })
      .use(listener)
      .use(commonmark)
      .use(gfm)
      .use(history)
  );

  return <Milkdown />;
};

export default function Typora() {
  return (
    <MilkdownProvider>
      <MilkdownEditor />
    </MilkdownProvider>
  );
}
