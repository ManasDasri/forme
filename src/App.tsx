import { useEffect, useState } from "react";
import { catalog, categories, type Category } from "./catalog";
import { Demo } from "./Demo";
import { Toaster } from "./registry/toast";
import { LibraryBrowser } from "./Library";
import { SearchDialog } from "./SearchDialog";
import { DocsPage } from "./Docs";
import { CopyInstall, Footer, Header, Lazy, Scene, cardHandlers, medianSize, proof, useTheme } from "./ui";

export const groups = categories.slice(1).map((name) => ({ name, slug: name.toLowerCase() }));
const groupInks = ["vermilion", "sky", "maize", "spruce", "blush", "ultramarine", "paper", "plum", "metal", "maize"];

/** One live component locked into the frame. */
function Block({ slug, area, title, color }: { slug: string; area: string; title?: string; color?: string }) {
  const name = catalog.find((c) => c.slug === slug)!.name;
  return (
    <figure className="block" style={{ gridArea: area }} {...cardHandlers(`/docs/${slug}/`)}>
      <Lazy className="block-live">
        <Demo slug={slug} title={title} color={color} />
      </Lazy>
      <figcaption>
        <a href={`/docs/${slug}/`}>{name}</a>
      </figcaption>
    </figure>
  );
}

function HomePage() {
  const night = useTheme() === "dark";
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero" data-scene={night ? "night" : "day"} aria-label="Introduction">
        <Scene night={night} />
        <div className="scene-text frame">
          <h1>
            Interface parts <br />
            that feel good <br />
            to touch.
          </h1>
          <p>
            {catalog.length} React components with some life in them. Copy the source in with one command, then change whatever
            you like.
          </p>
          <div className="actions">
            <a className="btn" href="/components/">
              Browse all {catalog.length}
            </a>
            <a className="btn btn-secondary" href="/docs/">
              Get started
            </a>
          </div>
        </div>
      </section>

      <section className="frame section" aria-labelledby="play-title">
        <header className="section-head">
          <h2 id="play-title">Go on, play with them</h2>
          <p>They all work. Open the letter, tear the ticket, cheer up the sun.</p>
        </header>
        <div className="forme">
          <Block slug="envelope" area="letter" />
          <Block slug="holo-card" area="holo" />
          <Block slug="vinyl-player" area="vinyl" color="#e9492b" />
          <Block slug="fluted-glass-shader" area="glass" />
          <Block slug="mood-slider" area="mood" />
          <Block slug="ticket" area="ticket" color="#e9492b" />
          <Block slug="split-flap" area="flap" />
          <Block slug="knob" area="knob" color="#ff6a3d" />
          <Block slug="spark-chart" area="chart" />
          <Block slug="rocker-switch" area="rocker" />
          <Block slug="fridge-magnets" area="magnets" title="play" />
          <Block slug="like-button" area="like" />
          <Block slug="reaction-bar" area="react" />
        </div>
      </section>

      <section className="frame section" aria-labelledby="kinds-title">
        <header className="section-head">
          <h2 id="kinds-title">Find the part you need</h2>
        </header>
        <nav className="kinds" aria-label="Browse by category">
          {groups.map((g, i) => {
            const items = catalog.filter((c) => c.category === g.name);
            return (
              <a key={g.slug} href={`/collections/${g.slug}/`} data-ink={groupInks[i]}>
                <strong>{g.name}</strong>
                <span>
                  {items
                    .slice(0, 3)
                    .map((c) => c.name)
                    .join(", ")}
                  {items.length > 3 && ` and ${items.length - 3} more`}
                </span>
              </a>
            );
          })}
          <a href="/components/" className="kinds-all">
            <strong>Everything</strong>
            <span>All {catalog.length} on one wall</span>
          </a>
        </nav>
      </section>

      <section className="frame section pair" aria-label="How Forme works">
        <div className="panel" data-ink="coal">
          <h2>The code becomes yours</h2>
          <p>
            The shadcn CLI copies TypeScript and scoped CSS into your project. There is no Forme package to update, no Tailwind
            needed, and nothing else to install. The median component is {medianSize()} gzipped.
          </p>
          <CopyInstall slug="ticket" />
        </div>
        <div className="panel" data-ink="paper">
          <h2>Every badge is a test</h2>
          <p>
            When a component says it respects reduced motion or works from the keyboard, a test reads its source and fails the
            build if that handling is missing. A second job installs all {catalog.length} into new Next.js and Vite apps and
            renders them.
          </p>
          <p className="panel-links">
            <a href="/docs/quality/">See every check</a>
            <a href={proof.traitTest}>Read the test</a>
            <a href={proof.installRuns}>Install runs</a>
          </p>
        </div>
      </section>
    </main>
  );
}

function LibraryPage({ saved = false, category }: { saved?: boolean; category?: Category }) {
  return (
    <main id="main" tabIndex={-1} className="page frame">
      <LibraryBrowser savedOnly={saved} initialCategory={category} title={saved ? "Bookmarks" : category || "Components"} />
    </main>
  );
}
function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <main id="main" tabIndex={-1} className="page frame message-page">
      <h1>{title}</h1>
      <p className="lede">{text}</p>
      <a className="btn" href="/components/">
        Browse components
      </a>
    </main>
  );
}

const normalize = (pathname: string) => pathname.replace(/\/+$/, "") || "/";
const isComponentDoc = (path: string) => catalog.some((c) => path === `/docs/${c.slug}`);

export default function App() {
  const [search, setSearch] = useState(false);
  const [path, setPath] = useState(() => normalize(location.pathname));
  // Internal links change the view without a page load, so the docs sidebar and
  // scroll position survive. Moving between components keeps your place.
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin) return;
      if (/\.\w+$/.test(link.pathname)) return; // Real files such as /registry.json.
      if (link.hash && link.pathname === location.pathname) return; // Same-page anchors.
      event.preventDefault();
      const next = normalize(link.pathname);
      const current = normalize(location.pathname);
      setSearch(false);
      if (next === current && link.search === location.search) return;
      history.pushState(null, "", link.pathname + link.search);
      setPath(next);
      if (isComponentDoc(next) && isComponentDoc(current)) return;
      scrollTo(0, 0);
      requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
    };
    const pop = () => setPath(normalize(location.pathname));
    document.addEventListener("click", click);
    window.addEventListener("popstate", pop);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", pop);
    };
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const group = groups.find((g) => path === `/collections/${g.slug}`);
  let page;
  if (path === "/") page = <HomePage />;
  else if (["/components", "/studio", "/collections", "/collections/experimental", "/collections/editorial"].includes(path))
    page = <LibraryPage key={path} />;
  else if (path === "/bookmarks") page = <LibraryPage key={path} saved />;
  else if (group) page = <LibraryPage key={path} category={group.name} />;
  else if (["/collections/next", "/collections/object", "/collections/kinetic"].includes(path))
    page = <MessagePage title="More is on the way" text="New components arrive in focused drops. No release date is set yet." />;
  else if (path === "/docs" || path.startsWith("/docs/")) page = <DocsPage slug={path.slice(5).replace(/^\//, "")} />;
  else page = <MessagePage title="Page not found" text="This address doesn't match anything on Forme." />;
  useEffect(() => {
    const component = catalog.find((c) => path === `/docs/${c.slug}`);
    const titles: [boolean, string][] = [
      [!!component, component?.name || ""],
      [path.startsWith("/docs"), "Docs"],
      [path === "/bookmarks", "Bookmarks"],
      [!!group, group?.name || ""],
      [path === "/components", "Components"],
    ];
    document.title = `${titles.find(([match]) => match)?.[1] || "Interface parts that feel good to touch"} – Forme`;
  }, [path, group]);
  return (
    <>
      <Header over={path === "/"} onSearch={() => setSearch(true)} />
      {page}
      <Footer />
      {search && <SearchDialog close={() => setSearch(false)} />}
      <Toaster />
    </>
  );
}
