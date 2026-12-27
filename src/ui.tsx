import { TypeWall } from "./registry/type-wall";
import { ThemeToggle } from "./registry/theme-toggle";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type React from "react";
import { catalog, categories, traitInfo, type Trait } from "./catalog";
import sizes from "./sizes.json";

export const installCommand = (...slugs: string[]) =>
  `npx shadcn@latest add ${slugs.map((slug) => `${location.origin}/r/${slug}.json`).join(" ")}`;
export const sizeOf = (slug: string) =>
  `${(((sizes as Record<string, number>)[slug] || 0) / 1024).toFixed(1)} kB`;
export const medianSize = () => {
  const values = catalog
    .map((c) => (sizes as Record<string, number>)[c.slug])
    .sort((a, b) => a - b);
  return `${(values[Math.floor(values.length / 2)] / 1024).toFixed(1)} kB`;
};

export const REPO = "https://github.com/ManasDasri/forme";
/** Where each claim on the site can be checked. */
export const proof = {
  traitTest: `${REPO}/blob/main/scripts/traits.test.mjs`,
  checkRuns: `${REPO}/actions/workflows/check.yml`,
  installRuns: `${REPO}/actions/workflows/install-smoke.yml`,
  installRunner: `${REPO}/blob/main/scripts/smoke/run.mjs`,
};
export function Icon({ name }: { name: "search" | "bookmark" | "bookmark-filled" | "copy" | "check" | "github" | "menu" | "close" }) {
  const paths = {
    github: (
      <path
        fill="currentColor"
        stroke="none"
        d="M12 2.5a9.5 9.5 0 0 0-3 18.52c.47.09.65-.2.65-.46v-1.6c-2.64.57-3.2-1.27-3.2-1.27-.43-1.1-1.05-1.4-1.05-1.4-.86-.59.07-.58.07-.58.95.07 1.45.98 1.45.98.85 1.45 2.22 1.03 2.76.79.09-.61.33-1.03.6-1.27-2.1-.24-4.32-1.05-4.32-4.69 0-1.04.37-1.88.98-2.55-.1-.24-.42-1.2.1-2.5 0 0 .8-.26 2.6.97a9 9 0 0 1 4.74 0c1.8-1.23 2.6-.97 2.6-.97.52 1.3.2 2.26.1 2.5.6.67.97 1.51.97 2.55 0 3.65-2.22 4.45-4.34 4.68.34.3.65.88.65 1.78v2.64c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5Z"
      />
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z" />,
    "bookmark-filled": <path d="M6 4h12v17l-6-4-6 4V4Z" fill="currentColor" />,
    copy: (
      <>
        <rect x="8" y="8" width="12" height="12" rx="1" />
        <path d="M16 8V4H4v12h4" />
      </>
    ),
    check: <path d="m5 12 5 5L20 7" />,
    menu: <path d="M4 8h16M4 16h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  };
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
/** An f made of four parts. */
export function Mark() {
  return (
    <svg className="brand-mark" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="1.5" y="9.5" width="6.2" height="5.5" rx="1.5" />
      <path d="M8.9 8.500A6.5 6.5 0 0 1 15.1 2v18.500a1.5 1.5 0 0 1-1.5 1.500h-3.200a1.5 1.5 0 0 1-1.5-1.500Z" />
      <path d="M16.3 2h3.200a3 3 0 0 1 3 3v1.500a1.5 1.5 0 0 1-1.5 1.500h-4.700Z" />
      <rect x="16.3" y="9.5" width="6.2" height="5.5" rx="1.5" />
    </svg>
  );
}
/** Component names grouped by kind, as a native menu for small screens. */
export function JumpTo({ slug }: { slug: string }) {
  return (
    <label className="jump-to">
      <span>Go to</span>
      <select value={slug} onChange={(e) => visit(`/docs/${e.target.value ? `${e.target.value}/` : ""}`)}>
        <option value="">Getting started</option>
        {categories.slice(1).map((group) => (
          <optgroup key={group} label={group}>
            {catalog
              .filter((c) => c.category === group)
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
/** Mounts live previews only near the viewport, keeping WebGL contexts bounded. */
export function Lazy({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "240px",
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {near ? children : null}
    </div>
  );
}
export function Traits({ traits, compact = false }: { traits: Trait[]; compact?: boolean }) {
  return (
    <ul className={`traits${compact ? " is-compact" : ""}`} aria-label="Verified behavior">
      {traits.map((t) => (
        <li key={t} title={traitInfo[t].check}>
          <Icon name="check" />
          {traitInfo[t].label}
        </li>
      ))}
    </ul>
  );
}
/** Card behavior shared by the library and the home showcase:
 * clicking the card opens its docs unless the click lands on one of the component's own controls. */
const interactive = "button, a, input, select, textarea, label, dialog, [role=slider], [role=combobox], [tabindex], .forme-stack-card, .forme-flow li, .forme-sign-paper";
/** Follow a link from code. The app routes it, so the page doesn't reload. */
export function visit(href: string, from: Element = document.body) {
  const link = document.createElement("a");
  link.href = href;
  from.appendChild(link);
  link.click();
  link.remove();
}
export function cardHandlers(href: string) {
  return {
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      // Only controls inside the card count; ancestors like <main tabindex=-1> don't.
      const hit = (e.target as Element).closest(interactive);
      if ((hit && e.currentTarget.contains(hit)) || window.getSelection()?.toString()) return;
      visit(href, e.currentTarget);
    },
  };
}
export function useCopy() {
  const [copied, setCopied] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
    } catch {
      setCopied("Copy failed. Select the text and copy it manually.");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 2200);
  }
  return [copied, copy] as const;
}

export function Header({ onSearch, over }: { onSearch: () => void; over?: boolean }) {
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || "light");
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#121316" : "#e6e9eb");
    try {
      localStorage.setItem("forme-theme", next);
    } catch {}
  }
  const path = location.pathname;
  useEffect(() => setMenu(false), [path]);
  const links = [
    ["/components/", "Components"],
    ["/docs/", "Docs"],
  ];
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`site-header${over ? " is-over" : ""}`}>
        <div className="header frame">
          <a className="wordmark" href="/" aria-label="Forme home">
            <Mark />
            forme
          </a>
          <nav id="main-nav" className={`main-nav${menu ? " is-open" : ""}`} aria-label="Main navigation">
            {links.map(([href, label]) => (
              <a key={href} href={href} aria-current={path.startsWith(href.slice(0, -1)) ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="header-search" onClick={onSearch} aria-label="Search components">
              <Icon name="search" />
              <span>Search</span>
              <kbd>⌘K</kbd>
            </button>
            <a className="icon-button" href={REPO} aria-label="Forme on GitHub">
              <Icon name="github" />
            </a>
            <a className="icon-button" href="/bookmarks/" aria-label="Bookmarks">
              <Icon name="bookmark" />
            </a>
            <ThemeToggle className="header-sky" dark={theme === "dark"} onChange={toggle} />
            <button
              className="icon-button mobile-toggle"
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-controls="main-nav"
              aria-label="Toggle navigation"
            >
              <Icon name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
const footerGuides = [
  ["/docs/", "Getting started"],
  ["/docs/theming/", "Theming"],
  ["/docs/accessibility/", "Motion & accessibility"],
  ["/docs/registry/", "Using the registry"],
];
/** The end of the home page: a wall of blocks that spells whatever you write on it. */
/** The site closes on a painting made of blocks. Type, and the blocks turn over to spell it. */
export function Footer({ short }: { short?: boolean }) {
  const night = useTheme() === "dark";
  const [text, setText] = useState("");
  return (
    <footer className="footer">
      <div className={`write${short ? " is-short" : ""}`} data-scene={night ? "night" : "day"}>
        <TypeWall
          text={text}
          src={`/images/art/${night ? "night" : "day"}.webp`}
          relief="/images/art/relief.webp"
          clear={short ? 0.3 : 0.17}
          wall={night ? "#14162e" : "#f3efe8"}
          colors={night ? ["#ff6a4a", "#f2be3e", "#f2bfc4", "#a9cbe6", "#f3efe8", "#5f79ff"] : ["#e9492b", "#2b3fd0", "#f2be3e", "#17493b", "#e88f9b", "#4b1e3f"]}
        />
        <label className="write-field">
          <span>Write on the wall</span>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={26} placeholder="Your name, maybe" autoComplete="off" spellCheck={false} enterKeyHint="done" />
        </label>
      </div>
      <div className="footer-row frame">
        <p>
          Free and MIT licensed. The glass, the blocks, the theme switch, and the messages on this site are{" "}
          <a href="/components/">Forme components</a> too.
        </p>
        <nav aria-label="Guides">
          {footerGuides.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <nav aria-label="Project">
          <a href={REPO}>GitHub</a>
          <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>
          <a href="/docs/quality/">How we verify</a>
          <a href={proof.checkRuns}>Test runs</a>
        </nav>
      </div>
    </footer>
  );
}
/** The theme on <html>, followed live so pictures can change with it. */
export function useTheme() {
  return useSyncExternalStore(
    (changed) => {
      const watcher = new MutationObserver(changed);
      watcher.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      return () => watcher.disconnect();
    },
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
  );
}
/** The install command with a copy button, as shown on the home page and in the docs. */
export function CopyInstall({ slug }: { slug: string | string[] }) {
  const [copied, copy] = useCopy();
  const command = installCommand(...[slug].flat());
  return (
    <div className="install-command">
      <Code text={command} />
      <button onClick={() => copy(command, "Copied")} aria-label="Copy install command">
        <Icon name={copied ? "check" : "copy"} />
      </button>
      <span className="sr-only" role="status">
        {copied}
      </span>
    </div>
  );
}
export function Code({ text }: { text: string }) {
  return (
    <pre className="code-block" tabIndex={0}>
      <code>{text}</code>
    </pre>
  );
}
