import { Fragment, useEffect, useRef, useState } from "react";
import { catalog, categories, exportName, inks, traitInfo, type Ink, type Trait } from "./catalog";
import { Demo } from "./Demo";
import { SignalSlider } from "./registry/signal-slider";
import { Code, CopyInstall, Icon, JumpTo, Lazy, Traits, cardHandlers, installCommand, proof, sizeOf, useCopy } from "./ui";
import registry from "../registry.json";

const sources = import.meta.glob("./registry/*.{tsx,css}", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;
const filesOf = (slug: string) =>
  registry.items.find((i) => i.name === slug)!.files.map((f) => f.path.split("/").pop()!);
/** A paste-ready brief for a coding agent, built from the same data as the docs. */
const agentPrompt = (slug: string) => {
  const c = catalog.find((item) => item.slug === slug)!;
  return `Add the Forme ${c.name} component to this React project.

1. Install the source (TypeScript and scoped CSS, no Forme package):
   ${installCommand(slug)}
   If components.json is missing, create one first: https://forme-amber.vercel.app/docs/registry/

2. Import and use it:
   import { ${exportName(slug)} } from "@/components/forme/${slug}"

   ${c.usage.replace(/\n/g, "\n   ")}

Behavior: ${c.props}

Keep the installed files together, since they import each other. Connect any placeholder handlers to real actions.`;
};
const guides = [
  { slug: "", title: "Getting started", intro: "Install a component and put it on a page." },
  { slug: "quality", title: "How we verify", intro: "What the badges mean, and the tests behind them." },
  { slug: "theming", title: "Theming", intro: "Change colors, sizes, and speed without fighting the styles." },
  { slug: "accessibility", title: "Motion & accessibility", intro: "How components behave for people who prefer less motion or don't use a pointer." },
  { slug: "registry", title: "Using the registry", intro: "What the CLI installs, and how to set it up." },
];

function Source({ slug, copy }: { slug: string; copy: (text: string, label: string) => void }) {
  const files = filesOf(slug);
  const [file, setFile] = useState(files[0]);
  const [text, setText] = useState("");
  useEffect(() => {
    let current = true;
    sources[`./registry/${file}`]?.().then((value) => current && setText(value));
    return () => {
      current = false;
    };
  }, [file]);
  return (
    <>
      <div className="code-toolbar">
        <div className="file-tabs" role="group" aria-label="Source file">
          {files.map((name) => (
            <button key={name} onClick={() => setFile(name)} aria-pressed={file === name}>
              {name}
            </button>
          ))}
        </div>
        <button onClick={() => copy(text, `${file} copied`)}>
          <Icon name="copy" /> Copy
        </button>
      </div>
      <Code text={text || "Loading…"} />
    </>
  );
}

export function Workbench({ slug }: { slug: string }) {
  const component = catalog.find((c) => c.slug === slug)!;
  const [tab, setTab] = useState(
    new URLSearchParams(location.search).get("view") === "source" ? "source" : "preview",
  );
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [color, setColor] = useState(component.color);
  const [speed, setSpeed] = useState(1);
  const [mobile, setMobile] = useState(false);
  const [ink, setInk] = useState<Ink | undefined>(component.ink);
  const [replay, setReplay] = useState(0);
  const [copied, copy] = useCopy();
  const tabs = ["preview", "usage", "source"];
  // The snippet follows the playground, so what you tune is what you copy.
  let snippet = component.usage
    .replace(/color="#[0-9a-f]{6}"/i, (own) => (color ? `color="${color}"` : own))
    .replace(/speed=\{[\d.]+\}/, `speed={${speed}}`);
  if (component.text && title) snippet = snippet.replace(component.text, title);
  return (
    <div className="workbench">
      <div className="workbench-toolbar">
        <div className="segmented" role="group" aria-label="Component view">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                history.replaceState(null, "", `${location.pathname}${t === "source" ? "?view=source" : ""}`);
              }}
              aria-pressed={tab === t}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="workbench-actions">
          <button className="btn btn-secondary btn-small" onClick={() => copy(agentPrompt(slug), "Copied prompt for your coding agent")}>
            <Icon name="copy" /> Copy prompt
          </button>
        {tab === "preview" && (
          <div className="segmented">
            <button onClick={() => setMobile(!mobile)} aria-pressed={mobile}>
              Narrow
            </button>
            <button onClick={() => setReplay((n) => n + 1)}>Replay</button>
          </div>
        )}
        </div>
      </div>
      {tab === "preview" && (
        <>
          <div className="workbench-canvas">
            <div className={`workbench-stage${mobile ? " is-narrow" : ""}`} key={replay}>
              <Demo slug={slug} title={title} image={image || undefined} color={color} speed={speed} ink={ink} />
            </div>
          </div>
          <div className="workbench-controls">
              {component.text && (
                <label>
                  {component.category === "Buttons" ? "Label" : "Text"}
                  <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={component.text} maxLength={40} />
                </label>
              )}
              {component.ink && (
                <fieldset className="ink-picker">
                  <legend>Background</legend>
                  {inks.map((name) => (
                    <label key={name} data-ink={name} title={name}>
                      <input type="radio" name="ink" aria-label={name} checked={ink === name} onChange={() => setInk(name)} />
                    </label>
                  ))}
                </fieldset>
              )}
              {component.color && (
                <label className="control-color">
                  Color
                  <span className="color-swatch">
                    <span style={{ background: color }} />
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                    <code>{color}</code>
                  </span>
                </label>
              )}
              {component.speed && (
                <SignalSlider
                  className="control-speed"
                  label="Speed"
                  min={0}
                  max={3}
                  step={0.1}
                  value={speed}
                  onChange={setSpeed}
                  format={(v) => `${v.toFixed(1)}×`}
                  color="#2b3fd0"
                />
              )}
              {slug === "type-bed" && (
                <label>
                  Picture
                  <select value={image} onChange={(e) => setImage(e.target.value)}>
                    <option value="">Swimmer</option>
                    <option value="/images/art/day.webp">Day</option>
                    <option value="/images/art/night.webp">Night</option>
                    <option value="/images/art/cactus.webp">Cactus</option>
                    <option value="/images/art/orchard.webp">Pear</option>
                  </select>
                </label>
              )}
              <button
                className="btn btn-ghost btn-small"
                onClick={() => {
                  setTitle("");
                  setImage("");
                  setMobile(false);
                  setInk(component.ink);
                  setColor(component.color);
                  setSpeed(1);
                  setReplay((n) => n + 1);
                }}
              >
                Reset
              </button>
          </div>
          <div className="code-snippet">
              <div className="code-toolbar">
                <span>Your settings</span>
                <button onClick={() => copy(snippet, "Copied code")}>
                  <Icon name="copy" /> Copy
                </button>
              </div>
              <Code text={snippet} />
          </div>
        </>
      )}
      {tab === "usage" && (
        <div className="prose">
          <h2>Install</h2>
          <p>Run this in a React project with shadcn and import aliases configured.</p>
          <div className="code-toolbar">
            <span>Terminal</span>
            <button onClick={() => copy(installCommand(slug), "Install command copied")}>
              <Icon name="copy" /> Copy
            </button>
          </div>
          <Code text={installCommand(slug)} />
          <h2>Use</h2>
          <Code text={`import { ${exportName(slug)} } from "@/components/forme/${slug}"\n\n${component.usage}`} />
          <h2>Props & behavior</h2>
          <p>{component.props}</p>
          <p className="note">
            Installs {filesOf(slug).join(", ")}. Styles are imported by the component. Demo fonts and photos are not
            installed.
          </p>
        </div>
      )}
      {tab === "source" && <Source slug={slug} copy={copy} />}
      <p className="copy-status" role="status">
        {copied}
      </p>
    </div>
  );
}

/** The next three parts of the same kind, live, so there is always somewhere to go. */
function Neighbours({ slug }: { slug: string }) {
  const { category } = catalog.find((c) => c.slug === slug)!;
  const kin = catalog.filter((c) => c.category === category);
  const here = kin.findIndex((c) => c.slug === slug);
  const next = [1, 2, 3].map((n) => kin[(here + n) % kin.length]);
  return (
    <section className="neighbours" aria-labelledby="neighbours-title">
      <h2 id="neighbours-title">
        More in <a href={`/collections/${category.toLowerCase()}/`}>{category.toLowerCase()}</a>
      </h2>
      <div>
        {next.map((c) => (
          <article key={c.slug}>
            <div className="tile-preview" {...cardHandlers(`/docs/${c.slug}/`)}>
              <Lazy className="block-live">
                <Demo slug={c.slug} color={c.color} />
              </Lazy>
            </div>
            <a href={`/docs/${c.slug}/`}>{c.name}</a>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DocsPage({ slug }: { slug: string }) {
  const component = catalog.find((c) => c.slug === slug);
  const guide = guides.find((g) => g.slug === slug);
  const sidebar = useRef<HTMLElement>(null);
  // With this many entries, the current page can start out of sight in the sidebar.
  useEffect(() => {
    const nav = sidebar.current;
    const here = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && here && (here.offsetTop < nav.scrollTop || here.offsetTop > nav.scrollTop + nav.clientHeight - 40)) nav.scrollTop = here.offsetTop - nav.clientHeight / 3;
  }, [slug]);
  return (
    <main id="main" className="docs-layout frame">
      <aside className="docs-sidebar">
        <nav ref={sidebar} aria-label="Documentation">
          <p className="docs-group">Guides</p>
          {guides.map((g) => (
            <a key={g.slug} href={`/docs/${g.slug ? g.slug + "/" : ""}`} aria-current={slug === g.slug ? "page" : undefined}>
              {g.title}
            </a>
          ))}
          {categories.slice(1).map((group) => (
            <Fragment key={group}>
              <p className="docs-group">{group}</p>
              {catalog
                .filter((c) => c.category === group)
                .map((c) => (
                  <a key={c.slug} href={`/docs/${c.slug}/`} aria-current={slug === c.slug ? "page" : undefined}>
                    {c.name}
                  </a>
                ))}
            </Fragment>
          ))}
        </nav>
      </aside>
      <JumpTo slug={component?.slug ?? ""} />
      <article className="docs-content">
        <div className="breadcrumbs">
          <a href="/docs/">Docs</a>
          <span>/</span>
          {component ? component.category : "Guides"}
        </div>
        <header className="docs-heading">
          <h1>{component?.name || guide?.title || "Page not found"}</h1>
          <p>
            {component?.description ||
              (guide ? guide.intro : "This page is not part of the docs. Pick a guide from the navigation.")}
          </p>
          {component && (
            <div className="docs-facts">
              <Traits traits={component.traits} />
              <span className="fact">{sizeOf(component.slug)} gzipped</span>
              <a className="fact" href="/docs/quality/">
                How these are checked
              </a>
            </div>
          )}
          {component && <CopyInstall slug={component.slug} />}
        </header>
        {component ? (
          <>
            <Workbench key={slug} slug={slug} />
            <Neighbours slug={slug} />
          </>
        ) : guide ? (
          <Guide slug={slug} />
        ) : (
          <a className="btn" href="/docs/">
            Open documentation
          </a>
        )}
      </article>
    </main>
  );
}

function Quality() {
  const traits = Object.keys(traitInfo) as Trait[];
  return (
    <div className="prose">
      <h2>Badges you can audit</h2>
      <p>
        Every badge on this site maps to a concrete check in{" "}
        <a href={proof.traitTest}>
          <code>scripts/traits.test.mjs</code>
        </a>
        . The test reads each component's installed files and fails the build if a claimed behavior is missing from the
        source. It also fails if a render loop has no offscreen pause. CI runs it on every push, and{" "}
        <a href={proof.checkRuns}>every run is public</a>.
      </p>
      <p>
        A second job, <a href={proof.installRunner}>the install test</a>, creates fresh Next.js and Vite apps, installs every
        component with the shadcn CLI, builds both, and renders each component in a browser. It fails on any build error
        or page crash. <a href={proof.installRuns}>See its runs</a>.
      </p>
      <ul className="check-list">
        {traits.map((t) => (
          <li key={t}>
            <strong>{traitInfo[t].label}</strong>
            <span>{traitInfo[t].check}</span>
          </li>
        ))}
      </ul>
      <p className="note">
        These checks confirm that the handling exists in code. They are not a substitute for testing your finished page with
        a keyboard, a screen reader, and reduced motion enabled.
      </p>
      <h2>Per component</h2>
      <div className="quality-table" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col">Size</th>
              {traits.map((t) => (
                <th scope="col" key={t}>
                  {traitInfo[t].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {catalog.map((c) => (
              <tr key={c.slug}>
                <th scope="row">
                  <a href={`/docs/${c.slug}/`}>{c.name}</a>
                </th>
                <td>{sizeOf(c.slug)}</td>
                {traits.map((t) => (
                  <td key={t}>{c.traits.includes(t) ? <span aria-label="Yes">✓</span> : <span aria-label="Not applicable">–</span>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note">
        Size is every file the CLI copies, gzipped, measured by <code>scripts/build-registry.mjs</code>. Your bundler's
        output after minification will usually be smaller.
      </p>
    </div>
  );
}

function Guide({ slug }: { slug: string }) {
  const command = installCommand("ticket");
  if (slug === "quality") return <Quality />;
  if (slug === "theming")
    return (
      <div className="prose">
        <h2>Color and speed</h2>
        <p>
          Components with a color prop take a hex value. Most shaders also take a speed from 0 to 3.
          Their container controls the size. Shader color and speed update a uniform without recompiling the program.
        </p>
        <Code text={'<div style={{ height: 480 }}>\n  <LightRaysShader color="#ffd7a8" speed={0.6} />\n</div>'} />
        <h2>CSS variables</h2>
        <p>
          Each component exposes the colors worth changing as CSS variables, listed on its page. Set them on the component or
          any parent. Everything else lives in the scoped CSS file, which is yours to edit.
        </p>
        <Code text={".checkout {\n  --forme-slide-fill: #2f9e6b;\n}\n.guestbook {\n  --forme-envelope: #e8dcc8;\n  --forme-envelope-wax: #17493b;\n}\n.settings {\n  --forme-rocker-light: #ffb020;\n}"} />
        <h2>Type and backgrounds</h2>
        <p>
          Components inherit your font. Labels and outlines use your text color, while physical objects such as cards,
          tickets, and keycaps bring their own. Use the background picker on any component page to see it on ten colors.
        </p>
      </div>
    );
  if (slug === "accessibility")
    return (
      <div className="prose">
        <h2>Reduced motion</h2>
        <p>
          Every component handles the reduced-motion preference. Shaders render one still frame. Folders,
          books, and envelopes open without the swing. Hold to confirm and Delete with undo keep their progress, because it
          carries information.
        </p>
        <h2>Pause, keyboard, and touch</h2>
        <p>
          Buttons, checkboxes, radios, and dialogs are the native elements. Custom controls such as the knob, ruler, and
          wheel are sliders that answer to arrow keys, Page Up, Page Down, Home, and End. Anything you can drag also has a
          way to do it without dragging: sortable rows and fridge magnets move with arrow keys, and signatures can be typed.
          The radar and oscilloscope include a visible pause control.
        </p>
        <h2>Rendering budget</h2>
        <p>
          Render loops stop when offscreen or in a hidden tab. Shaders cap pixel density and fall back to a static gradient
          if WebGL is unavailable or the context is lost. This site mounts previews only near the viewport.
        </p>
        <h2>Before shipping a client project</h2>
        <p>
          Test with a keyboard and a screen reader, check contrast after recoloring, and review the page with reduced
          motion enabled. Previews are checked in Chromium; test your other target browsers too.
        </p>
      </div>
    );
  if (slug === "registry")
    return (
      <div className="prose">
        <h2>Install the source</h2>
        <p>
          The public registry contains all {catalog.length} components. The CLI
          copies TypeScript and scoped CSS into your components directory. There is no Forme runtime package.
        </p>
        <Code text={command} />
        <h2>Setup</h2>
        <p>
          The CLI needs a components.json and an @ import alias. Forme doesn't use Tailwind, so if you don't already use
          shadcn, you can skip its init and add this file yourself:
        </p>
        <Code
          text={
            '{\n  "style": "new-york",\n  "rsc": true,\n  "tsx": true,\n  "tailwind": { "css": "app/globals.css", "baseColor": "neutral", "cssVariables": true },\n  "aliases": {\n    "components": "@/components",\n    "utils": "@/lib/utils",\n    "ui": "@/components/ui",\n    "lib": "@/lib",\n    "hooks": "@/hooks"\n  }\n}'
          }
        />
        <p>Use "rsc": false outside Next.js, and point the css path at any stylesheet in your project.</p>
        <p>
          The CLI reads the @ alias from your root tsconfig.json. Vite's template only sets paths in tsconfig.app.json, so
          add them to the root file too, or the CLI reports files as skipped and writes nothing where you expect:
        </p>
        <Code text={'{\n  "compilerOptions": { "paths": { "@/*": ["./src/*"] } }\n}'} />
        <p className="note">
          A job installs all {catalog.length} components from this registry into new Next.js and Vite projects, type-checks
          both in strict mode, and renders them in Chromium. <a href={proof.installRuns}>See its latest runs</a>. Safari and
          Firefox are not part of that job.
        </p>
        <h2>What goes into your project</h2>
        <Code
          text={
            "components/forme/\n  ticket.tsx\n  ticket.css\n\n# Shaders also include the shared runtime:\n  shader-canvas.tsx\n  shader-canvas.css"
          }
        />
        <p>Every component uses React and browser APIs only.</p>
        <h2>License</h2>
        <p>
          Every component is MIT licensed. Use it in personal and commercial projects, change it however you like, and
          keep the MIT copyright notice with the code.
        </p>
        <h2>Copy manually</h2>
        <p>Open the Source tab and copy every listed file into one folder. Keep relative imports intact.</p>
      </div>
    );
  return (
    <div className="prose">
      <h2>Install your first component</h2>
      <p>
        Forme has {catalog.length} components, from buttons and inputs to cards, charts, and shaders. All of them are free, MIT licensed, and include installable source.
      </p>
      <Code text={command} />
      <Code
        text={
          'import { Ticket } from "@/components/forme/ticket"\n\nexport function Pass() {\n  return <Ticket title="Night Garden" detail="Doors open at 19:00" />\n}'
        }
      />
      <p>
        Components that use browser APIs include a use client directive for frameworks with server components. Styles are
        imported by the component.
      </p>
      <a className="btn" href="/docs/ticket/">
        Try the ticket
      </a>
    </div>
  );
}
