import React, { useEffect, useRef, useState } from "react";
import terminal from "~/configs/terminal";
import user from "~/configs/user";
import { useInterval } from "~/hooks";
import type { TerminalData } from "~/types";

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const EMOJIS = ["\\(o_o)/", "(˚Δ˚)b", "(^-^*)", "(‵′)", "\\(°ˊДˋ°)/"];

const getEmoji = () => {
  return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
};

interface TerminalState {
  rmrf: boolean;
  content: JSX.Element[];
}

// rain animation is adopted from: https://codepen.io/P3R0/pen/MwgoKv
const HowDare = ({ setRMRF }: { setRMRF: (value: boolean) => void }) => {
  const FONT_SIZE = 12;

  const [emoji, setEmoji] = useState("");
  const dropsRef = useRef<number[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;

    if (!container || !canvas) return;

    canvas.height = container.offsetHeight;
    canvas.width = container.offsetWidth;

    const columns = Math.floor(canvas.width / FONT_SIZE);
    dropsRef.current = Array(columns).fill(1);

    setEmoji(getEmoji());
  }, []);

  const rain = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#2e9244";
    ctx.font = `${FONT_SIZE}px arial`;

    const drops = dropsRef.current;
    for (let x = 0; x < drops.length; x++) {
      const y = drops[x];
      const text = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      ctx.fillText(text, x * FONT_SIZE, y * FONT_SIZE);
      if (y * FONT_SIZE > canvas.height && Math.random() > 0.975) {
        drops[x] = 1;
      } else {
        drops[x] = y + 1;
      }
    }
  };

  useInterval(rain, 33);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 size-full bg-black text-white cursor-pointer"
      onClick={() => setRMRF(false)}
    >
      <canvas ref={canvasRef} />
      <div className="font-avenir absolute h-28 text-center space-y-4 m-auto inset-0">
        <div className="text-4xl">{emoji}</div>
        <div className="text-3xl">HOW DARE YOU!</div>
        <div>Click to go back</div>
      </div>
    </div>
  );
};

export default class Terminal extends React.Component<{}, TerminalState> {
  private history = [] as string[];
  private curHistory = 0;
  private curInputTimes = 0;
  private curDirPath = [] as string[];
  private curChildren: TerminalData[] = terminal;
  private containerRef = React.createRef<HTMLDivElement>();
  private commands: {
    [key: string]: { (): void } | { (arg?: string): void };
  };

  constructor(props: {}) {
    super(props);
    this.state = {
      content: [],
      rmrf: false
    };
    this.commands = {
      cd: this.cd,
      ls: this.ls,
      cat: this.cat,
      clear: this.clear,
      whoami: this.whoami,
      contact: this.contact,
      help: this.help
    };
  }

  componentDidMount() {
    this.generateInputRow(this.curInputTimes);
  }

  componentDidUpdate(_prevProps: {}, prevState: TerminalState) {
    if (prevState.content.length !== this.state.content.length && this.containerRef.current) {
      this.containerRef.current.scrollTop = this.containerRef.current.scrollHeight;
    }
  }

  addRow = (row: JSX.Element) => {
    this.setState((prev) => {
      if (prev.content.some((item) => item.key === row.key)) return null;
      return { content: [...prev.content, row] };
    });
  };

  getCurDirName = () => {
    if (this.curDirPath.length === 0) return "~";
    return this.curDirPath[this.curDirPath.length - 1];
  };

  getCurChildren = (): TerminalData[] => {
    let children: TerminalData[] = terminal;
    for (const name of this.curDirPath) {
      const folder = children.find((item) => item.title === name && item.type === "folder");
      if (!folder?.children) break;
      children = folder.children;
    }
    return children;
  };

  cd = (args?: string) => {
    if (args === undefined || args === "~") {
      this.curDirPath = [];
      this.curChildren = terminal;
    } else if (args === ".") {
      return;
    } else if (args === "..") {
      if (this.curDirPath.length === 0) return;
      this.curDirPath.pop();
      this.curChildren = this.getCurChildren();
    } else {
      const target = this.curChildren.find((item) => item.title === args && item.type === "folder");
      if (!target) {
        this.generateResultRow(
          this.curInputTimes,
          <span>{`cd: no such file or directory: ${args}`}</span>
        );
      } else {
        this.curChildren = target.children ?? [];
        this.curDirPath.push(target.title);
      }
    }
  };

  ls = () => {
    const result = this.curChildren.map((item) => (
      <span
        key={`terminal-result-ls-${this.curInputTimes}-${item.id}`}
        className={item.type === "file" ? "text-white" : "text-purple-300"}
      >
        {item.title}
      </span>
    ));
    this.generateResultRow(
      this.curInputTimes,
      <div className="grid grid-cols-4 w-full gap-x-2">{result}</div>
    );
  };

  cat = (args?: string) => {
    if (!args) {
      this.generateResultRow(this.curInputTimes, <span>usage: cat {"<file>"}</span>);
      return;
    }
    const file = this.curChildren.find((item) => item.title === args && item.type === "file");

    if (!file) {
      this.generateResultRow(
        this.curInputTimes,
        <span>{`cat: ${args}: No such file or directory`}</span>
      );
    } else {
      this.generateResultRow(this.curInputTimes, <span>{file.content}</span>);
    }
  };

  clear = () => {
    this.setState({ content: [] });
  };

  whoami = () => {
    this.generateResultRow(
      this.curInputTimes,
      <div>
        <span className="text-green-300">{user.name}</span> — {user.role} ({user.location})
      </div>
    );
  };

  contact = () => {
    this.generateResultRow(
      this.curInputTimes,
      <ul className="list-disc ml-6 pb-1">
        <li>Email: <a className="text-blue-300 underline" href={`mailto:${user.email}`}>{user.email}</a></li>
        <li>Phone: <a className="text-blue-300 underline" href={`tel:${user.phoneRaw}`}>{user.phone}</a></li>
        <li>GitHub: <a className="text-blue-300 underline" href={user.githubUrl} target="_blank" rel="noopener noreferrer">@{user.github}</a></li>
      </ul>
    );
  };

  help = () => {
    const help = (
      <ul className="list-disc ml-6 pb-1.5">
        <li>
          <span className="text-red-400">cat {"<file>"}</span> - See the content of {"<file>"}
        </li>
        <li>
          <span className="text-red-400">cd {"<dir>"}</span> - Move into{" <dir>"}, &quot;cd ..&quot; to move to the parent directory, &quot;cd&quot; or &quot;cd ~&quot; to return to root
        </li>
        <li>
          <span className="text-red-400">ls</span> - See files and directories in the current directory
        </li>
        <li>
          <span className="text-red-400">whoami</span> - Display developer profile
        </li>
        <li>
          <span className="text-red-400">contact</span> - Show contact details
        </li>
        <li>
          <span className="text-red-400">clear</span> - Clear the screen
        </li>
        <li>
          <span className="text-red-400">help</span> - Display this help menu
        </li>
        <li>
          <span className="text-red-400">rm -rf /</span> - :)
        </li>
        <li>
          press <span className="text-red-400">up arrow / down arrow</span> - Select history commands
        </li>
        <li>
          press <span className="text-red-400">tab</span> - Auto complete
        </li>
      </ul>
    );
    this.generateResultRow(this.curInputTimes, help);
  };

  autoComplete = (text: string) => {
    if (text === "") return text;

    const input = text.split(/\s+/);
    const cmd = input[0];
    const args = input[1];

    let result = text;

    if (args === undefined) {
      const guess = Object.keys(this.commands).find((item) => item.startsWith(cmd));
      if (guess !== undefined) result = guess;
    } else if (cmd === "cd" || cmd === "cat") {
      const type = cmd === "cd" ? "folder" : "file";
      const guess = this.curChildren.find(
        (item) => item.type === type && item.title.startsWith(args)
      );
      if (guess !== undefined) result = `${cmd} ${guess.title}`;
    }
    return result;
  };

  keyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const keyCode = e.key;
    const inputElement = e.currentTarget;
    const inputText = inputElement.value.trim();
    const input = inputText.split(/\s+/);

    if (keyCode === "Enter") {
      if (inputText) {
        this.history.push(inputText);
      }

      const cmd = input[0];
      const args = input[1];

      inputElement.setAttribute("readonly", "true");

      if (inputText.startsWith("rm -rf")) {
        this.setState({ rmrf: true });
      } else if (cmd === "") {
        // empty line — just print next prompt
      } else if (Object.prototype.hasOwnProperty.call(this.commands, cmd)) {
        this.commands[cmd](args);
      } else {
        this.generateResultRow(
          this.curInputTimes,
          <span>{`zsh: command not found: ${cmd}`}</span>
        );
      }

      this.curHistory = this.history.length;
      this.curInputTimes += 1;
      this.generateInputRow(this.curInputTimes);
    } else if (keyCode === "ArrowUp") {
      e.preventDefault();
      if (this.history.length > 0) {
        if (this.curHistory > 0) this.curHistory--;
        inputElement.value = this.history[this.curHistory] ?? "";
      }
    } else if (keyCode === "ArrowDown") {
      e.preventDefault();
      if (this.history.length > 0) {
        if (this.curHistory < this.history.length) this.curHistory++;
        inputElement.value =
          this.curHistory === this.history.length
            ? ""
            : this.history[this.curHistory] ?? "";
      }
    } else if (keyCode === "Tab") {
      e.preventDefault();
      inputElement.value = this.autoComplete(inputText);
    }
  };

  focusOnInput = (id: number) => {
    const input = document.querySelector(`#terminal-input-${id}`) as HTMLInputElement | null;
    input?.focus();
  };

  generateInputRow = (id: number) => {
    const newRow = (
      <div key={`terminal-input-row-${id}`} className="flex">
        <div className="w-max hstack space-x-1.5">
          <span className="text-yellow-200">
            {user.name} <span className="text-green-300">{this.getCurDirName()}</span>
          </span>
          <span className="text-red-400">{">"}</span>
        </div>
        <input
          id={`terminal-input-${id}`}
          className="flex-1 px-1 text-white outline-none bg-transparent"
          onKeyDown={this.keyPress}
          autoFocus={true}
        />
      </div>
    );
    this.addRow(newRow);
  };

  generateResultRow = (id: number, result: JSX.Element) => {
    const newRow = (
      <div key={`terminal-result-row-${id}`} className="break-all">
        {result}
      </div>
    );
    this.addRow(newRow);
  };

  render() {
    return (
      <div
        ref={this.containerRef}
        className="terminal font-terminal font-normal relative h-full bg-gray-800/90 overflow-y-scroll text-white text-sm"
        onClick={() => this.focusOnInput(this.curInputTimes)}
      >
        {this.state.rmrf && (
          <HowDare setRMRF={(value: boolean) => this.setState({ rmrf: value })} />
        )}
        <div className="py-2 px-1.5">
          <span className="text-green-300">help</span>: Hey, you found {user.firstName}&apos;s terminal!
          Type `help` to get started.
        </div>
        <div id="terminal-content" className="px-1.5 pb-2">
          {this.state.content}
        </div>
      </div>
    );
  }
}
