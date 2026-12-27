import { useState } from "react";
import { catalog, categories, type CatalogItem, type Category } from "./catalog";
import { Demo } from "./Demo";
import { GlassBand } from "./Glass";
import { Icon, Lazy, cardHandlers, installCommand, sizeOf } from "./ui";
import { toast } from "./registry/toast";
import { filterLibrary, restoreBookmarks } from "./library-state";

export function LibraryBrowser({ title, savedOnly = false, initialCategory }: { title: string; savedOnly?: boolean; initialCategory?: Category }) {
  const params = new URLSearchParams(location.search);
  const asked = params.get("category") as Category;
  const [category, setCategory] = useState<Category>(initialCategory ?? (categories.includes(asked) ? asked : "All components"));
  const [query, setQuery] = useState(params.get("q") || "");
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return restoreBookmarks(localStorage.getItem("forme-bookmarks"), catalog.map((c) => c.slug));
    } catch {
      return [];
    }
  });
  const copy = async (text: string, name: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("Install command copied", { description: name, tone: "success" });
    } catch {
      toast("Couldn't copy", { description: "Open the component to copy the command manually.", tone: "error" });
    }
  };
  const visible = filterLibrary(catalog, { query, category, savedOnly, saved, sort: "curated" });
  function bookmark(slug: string) {
    const next = saved.includes(slug) ? saved.filter((x) => x !== slug) : [...saved, slug];
    setSaved(next);
    try {
      localStorage.setItem("forme-bookmarks", JSON.stringify(next));
      toast(next.includes(slug) ? "Saved to bookmarks" : "Removed from bookmarks", {
        description: catalog.find((c) => c.slug === slug)?.name,
      });
    } catch {
      toast("Saved for this visit only", { description: "Browser storage is unavailable." });
    }
  }
  const tile = (c: CatalogItem) => {
    const isSaved = saved.includes(c.slug);
    return (
      <article className="tile" key={c.slug} data-span={c.span}>
        <div className="tile-preview" {...cardHandlers(`/docs/${c.slug}/`)}>
          <Lazy className="block-live">
            <Demo slug={c.slug} color={c.color} />
          </Lazy>
        </div>
        <div className="tile-meta">
          <a href={`/docs/${c.slug}/`}>{c.name}</a>
          <span>{sizeOf(c.slug)}</span>
          <button onClick={() => bookmark(c.slug)} aria-label={`Bookmark ${c.name}`} aria-pressed={isSaved}>
            <Icon name={isSaved ? "bookmark-filled" : "bookmark"} />
          </button>
          <button onClick={() => copy(installCommand(c.slug), c.name)} aria-label={`Copy install command for ${c.name}`}>
            <Icon name="copy" />
          </button>
        </div>
      </article>
    );
  };
  // The full wall is split by kind, so this many pieces stay easy to scan.
  const grouped = category === "All components" && !query.trim() && !savedOnly;
  return (
    <div className="library">
      <GlassBand category={category} />
      <header className="library-head">
        <h1>{title}</h1>
        {savedOnly && saved.length > 1 && (
          <button className="btn" onClick={() => copy(installCommand(...saved), `${saved.length} components in one command`)}>
            <Icon name="copy" /> Copy one install for all {saved.length}
          </button>
        )}
        <label className="search-field">
          <Icon name="search" />
          <input type="search" aria-label="Search components" placeholder="Search by name or what it does" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </header>
      <div className="filters" role="group" aria-label="Category">
        {categories.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c === "All components" ? "All" : c}
            <span>{filterLibrary(catalog, { query: "", category: c, savedOnly, saved, sort: "curated" }).length}</span>
          </button>
        ))}
      </div>
      {grouped ? (
        categories.slice(1).map((c) => (
          <section key={c} className="wall-group" aria-labelledby={`wall-${c}`}>
            <h2 id={`wall-${c}`}>{c}</h2>
            <div className="wall">{visible.filter((item) => item.category === c).map(tile)}</div>
          </section>
        ))
      ) : (
        <div className="wall">{visible.map(tile)}</div>
      )}
      {!visible.length && (
        <div className="library-empty">
          <h2>{savedOnly && !saved.length ? "Nothing saved yet" : "No components match"}</h2>
          <p>
            {savedOnly && !saved.length
              ? "Press the bookmark under any component and it will wait for you here, in this browser."
              : "Try a different word, or look through every category."}
          </p>
          {savedOnly && !saved.length ? (
            <a className="btn" href="/components/">
              Browse components
            </a>
          ) : (
            <button
              className="btn"
              onClick={() => {
                setCategory("All components");
                setQuery("");
              }}
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  );
}
