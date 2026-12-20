import React, { useEffect, useMemo, useRef, useState } from "react";
import { apps, launchpadApps } from "~/configs";
import type { LaunchpadData, AppsData } from "~/types";

type SpotlightEntry = (LaunchpadData | AppsData) & { entryType: "app" | "portfolio" };

const appLibraryCategories = [
  {
    name: "Social",
    apps: ["messages", "facetime", "mail"]
  },
  {
    name: "Productivity",
    apps: ["notes", "calculator", "clock", "terminal", "vscode", "typora", "bear"]
  },
  {
    name: "Entertainment",
    apps: ["music", "photos", "spotify", "youtube"]
  },
  {
    name: "Utilities",
    apps: ["system-settings", "app-store", "safari", "maps", "finder", "siri"]
  }
];

// Deterministic metadata hash so details don't flicker randomly on every re-render
function stableMeta(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  const major = (hash % 14) + 1;
  const minor = hash % 10;
  const size = ((hash >> 4) % 180) + 18;
  return {
    version: `${major}.${minor}.0`,
    size: `${size} MB`,
    date: "2026"
  };
}

// Evaluate only pure arithmetic expressions (prevents false positives like "town-team" or "medium-2.0")
const evalMath = (expr: string): string | null => {
  const trimmed = expr.trim();
  if (!trimmed || !/^[0-9+\-*/().%\s]+$/.test(trimmed)) return null;
  if (!/[0-9]/.test(trimmed) || !/[+\-*/%]/.test(trimmed)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${trimmed})`)();
    if (typeof result === "number" && isFinite(result)) {
      return Number.isInteger(result) ? String(result) : result.toFixed(6).replace(/\.?0+$/, "");
    }
  } catch {
    return null;
  }
  return null;
};

interface SpotlightProps {
  toggleSpotlight: () => void;
  openApp: (id: string) => void;
  toggleLaunchpad: (target: boolean) => void;
  btnRef: React.RefObject<HTMLDivElement>;
}

const SpotlightAppIcon = ({ app, sizeClass }: { app: any; sizeClass: string }) => {
  const isPortfolio = !!app.link || launchpadApps.some((p) => p.id === app.id);

  if (isPortfolio) {
    return (
      <div className={`${sizeClass} rounded-[22.5%] shadow-sm overflow-hidden flex items-center justify-center border border-black/10 dark:border-white/10 relative bg-[#121216]`}>
        <img src={app.img} alt={app.title} title={app.title} className="w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <img
      src={app.img}
      alt={app.title}
      title={app.title}
      className={`${sizeClass} object-contain drop-shadow-sm`}
    />
  );
};

export default function Spotlight({
  toggleSpotlight,
  openApp,
  toggleLaunchpad,
  btnRef
}: SpotlightProps) {
  const spotlightRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  useClickOutside(spotlightRef, toggleSpotlight, btnRef ? [btnRef] : []);

  const { appResults, portfolioResults, allResults } = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) {
      return {
        appResults: [] as SpotlightEntry[],
        portfolioResults: [] as SpotlightEntry[],
        allResults: [] as SpotlightEntry[]
      };
    }

    const aRes: SpotlightEntry[] = apps
      .filter((item) => item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q))
      .map((item) => ({ ...item, entryType: "app" as const }));

    const pRes: SpotlightEntry[] = launchpadApps
      .filter((item) => item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q))
      .map((item) => ({ ...item, entryType: "portfolio" as const }));

    return {
      appResults: aRes,
      portfolioResults: pRes,
      allResults: [...aRes, ...pRes]
    };
  }, [searchText]);

  const safeIndex = allResults.length > 0 ? Math.min(selectedIndex, allResults.length - 1) : 0;
  const curDetails = allResults[safeIndex] ?? null;

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchText, activeTab]);

  const launchEntry = (entry: SpotlightEntry | null) => {
    if (!entry) return;
    if (entry.entryType === "app" && !entry.link) {
      if (entry.id === "launchpad") toggleLaunchpad(true);
      else openApp(entry.id);
      toggleSpotlight();
    } else if (entry.link) {
      window.open(entry.link, "_blank", "noopener,noreferrer");
      toggleSpotlight();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      toggleSpotlight();
      return;
    }

    const numApps = allResults.length;
    if (e.key === "ArrowDown" && numApps > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(numApps - 1, prev + 1));
    } else if (e.key === "ArrowUp" && numApps > 0) {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter" && curDetails) {
      e.preventDefault();
      launchEntry(curDetails);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
    setActiveTab("All");
  };

  const mathResult = evalMath(searchText);
  const detailsMeta = curDetails ? stableMeta(curDetails.id) : null;

  const renderAppLibrary = () => (
    <div className="w-full h-full bg-transparent overflow-y-scroll p-4 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 content-start">
      {appLibraryCategories.map((cat) => (
        <div key={cat.name} className="flex flex-col">
          <span className="text-[13px] text-c-600 font-medium ml-3 mb-1.5">{cat.name}</span>
          <div className="bg-gray-200/50 dark:bg-gray-800/50 rounded-[24px] p-3.5 grid grid-cols-3 gap-3 backdrop-blur-md shadow-sm">
            {cat.apps.map((appId) => {
              const app = apps.find((a) => a.id === appId);
              if (!app) return null;
              return (
                <div
                  key={app.id}
                  title={app.title}
                  className="flex flex-col items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                  onClick={() => {
                    openApp(app.id);
                    toggleSpotlight();
                  }}
                >
                  <SpotlightAppIcon app={app} sizeClass="w-10 h-10" />
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const renderPortfolio = () => {
    const chunks = [];
    for (let i = 0; i < launchpadApps.length; i += 4) {
      chunks.push(launchpadApps.slice(i, i + 4));
    }
    const categoryNames = ["Featured", "Editorial & 3D", "More"];

    return (
      <div className="w-full h-full bg-transparent overflow-y-scroll p-4 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 content-start">
        {chunks.map((chunk, chunkIndex) => (
          <div key={chunkIndex} className="flex flex-col">
            <span className="text-[13px] text-c-600 font-medium ml-3 mb-1.5">
              {categoryNames[chunkIndex] || `Projects ${chunkIndex + 1}`}
            </span>
            <div className="bg-gray-200/50 dark:bg-gray-800/50 rounded-[24px] p-3.5 grid grid-cols-2 gap-3 backdrop-blur-md shadow-sm">
              {Array.from({ length: 4 }).map((_, index) => {
                const app = chunk[index];
                if (!app) return <div key={index} className="w-11 h-11" />;
                return (
                  <div
                    key={app.id}
                    title={app.title}
                    className="flex flex-col items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                    onClick={() => {
                      window.open(app.link, "_blank", "noopener,noreferrer");
                      toggleSpotlight();
                    }}
                  >
                    <SpotlightAppIcon app={app} sizeClass="w-11 h-11" />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className="spotlight"
      onKeyDown={handleKeyDown}
      onClick={() => inputRef.current?.focus()}
      ref={spotlightRef}
    >
      <div className="w-full h-14 sm:h-16 rounded-lg bg-transparent grid grid-cols-8 sm:grid-cols-11">
        <div className="col-start-1 col-span-1 flex-center">
          <img
            src="/img/icons/sf-icons/search.svg"
            alt="Search"
            className="ml-1 opacity-60 dark:invert"
            style={{ width: "24px", height: "24px" }}
          />
        </div>
        <input
          ref={inputRef}
          className={`col-start-2 col-span-7 ${
            curDetails ? "sm:col-span-9" : "sm:col-span-10"
          } bg-transparent no-outline px-1 text-c-black text-xl sm:text-2xl`}
          placeholder="Spotlight Search"
          value={searchText}
          onChange={handleInputChange}
          autoFocus={true}
        />
        {curDetails && (
          <div className="hidden sm:flex col-start-11 col-span-1 flex-center">
            <SpotlightAppIcon app={curDetails} sizeClass="w-8 h-8" />
          </div>
        )}
      </div>

      {/* Category pills */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 7,
          padding: "4px 14px 10px",
          borderBottom: searchText !== "" || activeTab !== "All" ? "1px solid var(--c-border)" : "none"
        }}
      >
        {["All", "Applications", "Portfolio"].map((label) => (
          <span
            key={label}
            onClick={(e) => {
              e.stopPropagation();
              setActiveTab(label);
              if (label !== "All") setSearchText("");
            }}
            style={{
              background: activeTab === label ? "rgba(0,122,255,0.12)" : "rgba(120,120,128,0.14)",
              color: activeTab === label ? "#007aff" : "var(--color-c-600)",
              borderRadius: 8,
              padding: "4px 11px",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              userSelect: "none"
            }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* Inline calculator result */}
      {mathResult !== null && activeTab === "All" && (
        <div
          className="px-4 pb-2 flex items-baseline gap-2"
          style={{ borderBottom: "var(--lg-border-subtle)" }}
        >
          <img
            src="/img/icons/sf-icons/calculator.svg"
            alt="Calculator"
            className="dark:invert opacity-60"
            style={{ width: "18px", height: "18px" }}
          />
          <span className="text-c-500 text-sm">{searchText} =</span>
          <span className="text-c-black font-semibold text-2xl">{mathResult}</span>
        </div>
      )}

      {(searchText !== "" || activeTab !== "All") && (
        <div className="flex h-85 bg-transparent border-t border-menu">
          {activeTab === "Applications" ? (
            renderAppLibrary()
          ) : activeTab === "Portfolio" ? (
            renderPortfolio()
          ) : (
            <>
              <div className="w-32 sm:w-72 border-r border-menu px-2.5 overflow-y-scroll">
                {appResults.length !== 0 && (
                  <div>
                    <div className="spotlight-type">Applications</div>
                    <ul className="w-full text-xs">
                      {appResults.map((app, idx) => {
                        const isSelected = safeIndex === idx;
                        return (
                          <li
                            key={`spotlight-app-${app.id}`}
                            className={`pr-1 h-7 w-full flex rounded cursor-default ${
                              isSelected ? "bg-blue-500 text-white" : "bg-transparent text-c-black"
                            }`}
                            onClick={() => setSelectedIndex(idx)}
                            onDoubleClick={() => launchEntry(app)}
                          >
                            <div className="w-8 flex items-center justify-center">
                              <SpotlightAppIcon app={app} sizeClass="w-5 h-5" />
                            </div>
                            <div className="flex-1 hstack overflow-hidden whitespace-nowrap pl-1">
                              {app.title}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {portfolioResults.length !== 0 && (
                  <div>
                    <div className="spotlight-type mt-1.5 before:(content-empty absolute left-0 top-0 ml-2 w-63.5 border-t border-menu)">
                      Portfolio
                    </div>
                    <ul className="w-full text-xs">
                      {portfolioResults.map((app, pIdx) => {
                        const globalIdx = appResults.length + pIdx;
                        const isSelected = safeIndex === globalIdx;
                        return (
                          <li
                            key={`spotlight-portfolio-${app.id}`}
                            className={`pr-1 h-7 w-full flex rounded cursor-default ${
                              isSelected ? "bg-blue-500 text-white" : "bg-transparent text-c-black"
                            }`}
                            onClick={() => setSelectedIndex(globalIdx)}
                            onDoubleClick={() => launchEntry(app)}
                          >
                            <div className="w-8 flex items-center justify-center">
                              <SpotlightAppIcon app={app} sizeClass="w-5 h-5" />
                            </div>
                            <div className="flex-1 hstack overflow-hidden whitespace-nowrap pl-1">
                              {app.title}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {curDetails && detailsMeta && (
                <div className="flex-1 vstack">
                  <div className="w-4/5 h-56 flex items-center justify-center flex-col border-b border-menu">
                    <SpotlightAppIcon app={curDetails} sizeClass="w-32 h-32" />
                    <div className="mt-4 text-xl text-c-black">{curDetails.title}</div>
                    <div className="text-xs text-c-500">{`Version: ${detailsMeta.version}`}</div>
                  </div>
                  <div className="flex-1 hstack text-xs">
                    <div className="w-1/2 text-right text-c-500">
                      <div>Kind</div>
                      <div>Size</div>
                      <div>Created</div>
                      <div>Modified</div>
                      <div>Developer</div>
                    </div>
                    <div className="flex-1 pl-2 text-c-black">
                      <div>{curDetails.entryType === "app" ? "Application" : "Portfolio Project"}</div>
                      <div>{detailsMeta.size}</div>
                      <div>{detailsMeta.date}</div>
                      <div>{detailsMeta.date}</div>
                      <div>Anas Mahfouz</div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
