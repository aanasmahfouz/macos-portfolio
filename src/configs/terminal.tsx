import type { TerminalData } from "~/types";
import user from "./user";

const terminal: TerminalData[] = [
  {
    id: "about",
    title: "about",
    type: "folder",
    children: [
      {
        id: "about-me",
        title: "intro.txt",
        type: "file",
        content: (
          <div className="py-1">
            <div>
              Hi, I'm {user.name} — a {user.role} based in {user.location}. I build
              high-performance full-stack applications and Awwwards-inspired interactive
              web experiences.
            </div>
          </div>
        )
      },
      {
        id: "about-interests",
        title: "interests.txt",
        type: "file",
        content:
          "Full-Stack Development / Creative Engineering / Next.js & TypeScript / GSAP & WebGL / Real-Time Apps"
      },
      {
        id: "about-availability",
        title: "availability.txt",
        type: "file",
        content:
          "Open to full-stack & creative frontend engineering opportunities, freelance work, and collaborations."
      },
      {
        id: "about-contact",
        title: "contact.txt",
        type: "file",
        content: (
          <ul className="list-disc ml-6">
            <li>
              Email:{" "}
              <a
                className="text-blue-300"
                href={`mailto:${user.email}`}
                target="_blank"
                rel="noreferrer"
              >
                {user.email}
              </a>
            </li>
            <li>
              Phone:{" "}
              <a
                className="text-blue-300"
                href={`tel:+20${user.phoneRaw.replace(/^0/, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                {user.phone} ({user.phoneRaw})
              </a>
            </li>
            <li>
              GitHub:{" "}
              <a
                className="text-blue-300"
                href={user.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                @{user.github}
              </a>
            </li>
            <li>
              LinkedIn:{" "}
              <a
                className="text-blue-300"
                href={user.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                {user.name}
              </a>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    id: "about-dream",
    title: "my-dream.cpp",
    type: "file",
    content: (
      <div className="py-1">
        <div>
          <span className="text-yellow-400">while</span>(
          <span className="text-blue-400">sleeping</span>) <span>{"{"}</span>
        </div>
        <div>
          <span className="text-blue-400 ml-9">money</span>
          <span className="text-yellow-400">++</span>;
        </div>
        <div>
          <span>{"}"}</span>
        </div>
      </div>
    )
  }
];

export default terminal;
