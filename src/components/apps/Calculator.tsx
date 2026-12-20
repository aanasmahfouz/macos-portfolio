import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";

type CalcOp = "+" | "-" | "×" | "÷" | null;

interface CalcState {
  display: string;
  prev: string;
  op: CalcOp;
  waitingForOperand: boolean;
  justCalc: boolean;
}

const BTN_ROWS = [
  ["AC", "+/-", "%", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "-"],
  ["1", "2", "3", "+"],
  ["0", ".", "="]
];

const btnStyle = (label: string) => {
  if (label === "AC" || label === "+/-" || label === "%") {
    return {
      background: "rgba(165,165,165,0.85)",
      color: "#1c1c1e"
    };
  }
  if (["÷", "×", "-", "+", "="].includes(label)) {
    return {
      background: "rgba(255,153,0,0.92)",
      color: "#fff"
    };
  }
  return {
    background: "rgba(80,80,80,0.45)",
    color: "#fff"
  };
};

function compute(a: number, b: number, op: CalcOp): number {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "×") return a * b;
  if (op === "÷") return b !== 0 ? a / b : NaN;
  return b;
}

function formatDisplay(n: string): string {
  const num = parseFloat(n);
  if (!Number.isFinite(num)) return "Error";
  if (n.endsWith(".")) return n;
  if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-7)) {
    return num.toExponential(6);
  }
  return parseFloat(num.toPrecision(12)).toString();
}

export default function Calculator() {
  const [state, setState] = useState<CalcState>({
    display: "0",
    prev: "",
    op: null,
    waitingForOperand: false,
    justCalc: false
  });

  const handleButton = useCallback((label: string) => {
    setState((s) => {
      const { display, prev, op, waitingForOperand, justCalc } = s;

      if (label === "AC") {
        return { display: "0", prev: "", op: null, waitingForOperand: false, justCalc: false };
      }

      if (label === "BACKSPACE") {
        if (display === "Error" || waitingForOperand || justCalc) {
          return { ...s, display: "0", waitingForOperand: false, justCalc: false };
        }
        const trimmed = display.length > 1 ? display.slice(0, -1) : "0";
        return { ...s, display: trimmed === "-" ? "0" : trimmed };
      }

      if (label === "+/-") {
        const parsed = parseFloat(display);
        if (!Number.isFinite(parsed)) return s;
        return { ...s, display: formatDisplay(String(parsed * -1)) };
      }

      if (label === "%") {
        const parsed = parseFloat(display);
        if (!Number.isFinite(parsed)) return s;
        return { ...s, display: formatDisplay(String(parsed / 100)), waitingForOperand: false };
      }

      if (["+", "-", "×", "÷"].includes(label)) {
        const nextOp = label as CalcOp;
        if (display === "Error") return s;

        // Chain previous pending operation if user already entered the second operand
        if (op && prev !== "" && !waitingForOperand) {
          const result = compute(parseFloat(prev), parseFloat(display), op);
          const formatted = formatDisplay(String(result));
          return {
            display: formatted,
            prev: formatted === "Error" ? "" : formatted,
            op: formatted === "Error" ? null : nextOp,
            waitingForOperand: true,
            justCalc: false
          };
        }

        return {
          display,
          prev: display,
          op: nextOp,
          waitingForOperand: true,
          justCalc: false
        };
      }

      if (label === "=") {
        if (!op || prev === "" || display === "Error") return s;
        const result = compute(parseFloat(prev), parseFloat(display), op);
        return {
          display: formatDisplay(String(result)),
          prev: "",
          op: null,
          waitingForOperand: false,
          justCalc: true
        };
      }

      if (label === ".") {
        if (waitingForOperand || justCalc || display === "Error") {
          return { ...s, display: "0.", waitingForOperand: false, justCalc: false };
        }
        if (display.includes(".") || display.includes("e")) return s;
        return { ...s, display: display + "." };
      }

      // Digit 0-9
      if (waitingForOperand || justCalc || display === "Error") {
        return { ...s, display: label, waitingForOperand: false, justCalc: false };
      }
      if (display.includes("e")) {
        return { ...s, display: label };
      }
      const newDisplay =
        display === "0" ? label : display.length < 12 ? display + label : display;
      return { ...s, display: newDisplay };
    });
  }, []);

  // Keyboard input — ignore when user is typing inside any input/textarea/editor
  useEffect(() => {
    const map: Record<string, string> = {
      "0": "0", "1": "1", "2": "2", "3": "3", "4": "4",
      "5": "5", "6": "6", "7": "7", "8": "8", "9": "9",
      ".": ".", "+": "+", "-": "-", "*": "×", "/": "÷",
      Enter: "=", "=": "=", Backspace: "BACKSPACE", Escape: "AC"
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (map[e.key]) {
        e.preventDefault();
        handleButton(map[e.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleButton]);

  return (
    <div
      className="flex flex-col size-full select-none"
      style={{
        background: "rgba(28,28,30,0.96)",
        borderRadius: "0 0 14px 14px",
        overflow: "hidden"
      }}
    >
      {/* Display */}
      <div
        className="flex-1 flex items-end justify-end px-5 pb-3"
        style={{ minHeight: 80, background: "rgba(0,0,0,0.3)" }}
      >
        <span
          className="font-display font-tabular"
          style={{
            color: "#fff",
            fontSize: state.display.length > 9 ? "28px" : "48px",
            fontWeight: 200,
            letterSpacing: "-1px",
            textAlign: "right",
            lineHeight: 1
          }}
        >
          {state.display}
        </span>
      </div>

      {/* Buttons */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "1px",
          background: "rgba(255,255,255,0.06)",
          padding: "1px"
        }}
      >
        {BTN_ROWS.map((row, ri) =>
          row.map((label, ci) => {
            const isZero = label === "0";
            return (
              <motion.button
                key={`${ri}-${ci}`}
                whileTap={{ scale: 0.92, opacity: 0.8 }}
                onClick={() => handleButton(label)}
                style={{
                  ...btnStyle(label),
                  gridColumn: isZero ? "span 2" : "span 1",
                  padding: isZero ? "0 0 0 24px" : "0",
                  height: "64px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "22px",
                  fontWeight: 300,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: isZero ? "flex-start" : "center",
                  backdropFilter: "blur(10px)",
                  transition: "background 0.15s ease",
                  outline: "none"
                }}
              >
                {label}
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}
