import React, { useEffect, useRef, useState } from "react";
import { useClickOutside } from "~/hooks";

interface ContextMenuProps {
  x: number;
  y: number;
  show: boolean;
  onClose: () => void;
  openApp: (id: string) => void;
}

const ITEM_STYLE: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "3px 10px",
  fontSize: "13.5px",
  lineHeight: "18px",
  cursor: "default",
  borderRadius: "4px",
  transition: "background 0.05s ease, color 0.05s ease",
  userSelect: "none",
  margin: "1px 5px"
};

const ContextMenuItem = ({
  children,
  onClick,
  onClose,
  disabled = false,
  hint
}: {
  children: React.ReactNode;
  onClick?: () => void;
  onClose: () => void;
  disabled?: boolean;
  hint?: string;
}) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className={hovered && !disabled ? "text-white" : "text-black dark:text-white"}
      style={{
        ...ITEM_STYLE,
        background: hovered && !disabled ? "var(--accent-blue)" : "transparent",
        opacity: disabled ? 0.5 : 1
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled && onClick) {
          onClick();
          onClose();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span>{children}</span>
      {hint && (
        <span
          style={{
            fontSize: "12px",
            opacity: hovered && !disabled ? 0.9 : 0.5,
            marginLeft: "auto",
            fontFamily: "var(--font-system)",
            letterSpacing: "1px"
          }}
        >
          {hint}
        </span>
      )}
    </div>
  );
};

function ContextMenuInner({ x, y, onClose, openApp }: Omit<ContextMenuProps, "show">) {
  const ref = useRef<HTMLDivElement>(null);

  useClickOutside(ref, onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const menuW = 240;
  const menuH = 260;
  const clampedX = Math.max(8, Math.min(x, (typeof window !== "undefined" ? window.innerWidth : 1280) - menuW - 8));
  const clampedY = Math.max(32, Math.min(y, (typeof window !== "undefined" ? window.innerHeight : 720) - menuH - 8));

  return (
    <div
      ref={ref}
      className="menu-box"
      style={{
        position: "fixed",
        top: clampedY,
        left: clampedX,
        width: `${menuW}px`,
        padding: "5px 0",
        zIndex: 400,
        fontFamily: "var(--font-system)",
        fontWeight: 400
      }}
    >
      <ContextMenuItem onClose={onClose} onClick={() => openApp("finder")}>Open Finder</ContextMenuItem>
      <div className="h-px bg-gray-300 dark:bg-white/10 my-1 mx-2" />
      <ContextMenuItem onClose={onClose} onClick={() => openApp("bear")}>About Anas Mahfouz</ContextMenuItem>
      <ContextMenuItem onClose={onClose} onClick={() => openApp("system-settings")}>
        Change Desktop Background...
      </ContextMenuItem>
      <div className="h-px bg-gray-300 dark:bg-white/10 my-1 mx-2" />
      <ContextMenuItem onClose={onClose} onClick={() => openApp("terminal")}>Open Terminal</ContextMenuItem>
      <ContextMenuItem onClose={onClose} disabled>Use Stacks</ContextMenuItem>
      <ContextMenuItem onClose={onClose} disabled>Sort By</ContextMenuItem>
      <ContextMenuItem onClose={onClose} disabled>Clean Up</ContextMenuItem>
      <ContextMenuItem onClose={onClose} disabled>Show View Options</ContextMenuItem>
    </div>
  );
}

export default function ContextMenu({ x, y, show, onClose, openApp }: ContextMenuProps) {
  if (!show) return null;
  return <ContextMenuInner x={x} y={y} onClose={onClose} openApp={openApp} />;
}
