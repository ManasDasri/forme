import { useState, type CSSProperties } from "react";
import { catalog, categories, type Category, type Ink } from "./catalog";
import { Demo } from "./Demo";
import { FlutedGlassShader } from "./registry/fluted-glass-shader";
import { KeyButton } from "./registry/key-button";
import { Knob } from "./registry/knob";
import { RockerSwitch } from "./registry/rocker-switch";
import { useTheme } from "./ui";
import "./glass.css";

// Four colors a glass: the ground, then three lights. Day grounds take dark type, night grounds take light type.
const glasses = {
  Ember: { cap: "#e9492b", day: ["#f6e9e2", "#ff8a5c", "#3b52ea", "#ffcb52"], night: ["#0d0f24", "#5a1f4a", "#2b3fd0", "#e9492b"] },
  Orchard: { cap: "#1f6b4a", day: ["#eef1df", "#f2be3e", "#1f7a55", "#ff8a5c"], night: ["#0b1814", "#17493b", "#8a9b1f", "#e9492b"] },
  Tide: { cap: "#2b3fd0", day: ["#e6eef4", "#a9cbe6", "#2b3fd0", "#f29aa6"], night: ["#0a1026", "#1d3a78", "#2b3fd0", "#4fb7c9"] },
};
type GlassName = keyof typeof glasses;

/** The opening. The parts on the plate run the glass behind it. */
export function Hero() {
  const night = useTheme() === "dark";
  const [name, setName] = useState<GlassName>("Ember");
  const [rib, setRib] = useState(46);
  const [moving, setMoving] = useState(true);
  const colors = glasses[name][night ? "night" : "day"];
  return (
    <section className="hero" data-scene={night ? "night" : "day"} aria-label="Introduction" style={{ "--ground": colors[0] } as CSSProperties}>
      <FlutedGlassShader rib={rib} colors={colors} speed={moving ? 1 : 0} />
      <div className="hero-row frame">
        <div className="scene-text">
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
        <div className="plate" role="group" aria-label="Change the glass">
          <Knob label="Rib width" min={14} max={140} step={2} value={rib} onChange={setRib} format={(v) => `${v} px`} color="#e9492b" />
          <div className="plate-switch">
            <RockerSwitch label="Movement" checked={moving} onChange={setMoving} />
            <span aria-hidden="true">Movement</span>
          </div>
          <div className="plate-keys">
            {(Object.keys(glasses) as GlassName[]).map((g) => (
              <KeyButton key={g} color={glasses[g].cap} ink="#fff" aria-pressed={g === name} onClick={() => setName(g)}>
                {g}
              </KeyButton>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// One rib a category, with the part that shows it off best.
const ribs: Record<string, [Ink, string]> = {
  Buttons: ["maize", "key-button"],
  Inputs: ["spruce", "range-slider"],
  Cards: ["blush", "book"],
  Media: ["coal", "photo-fan"],
  Navigation: ["sky", "dock"],
  Overlays: ["vermilion", "modal-dialog"],
  Feedback: ["plum", "live-island"],
  Chat: ["ultramarine", "voice-note"],
  Text: ["paper", "word-rotator"],
  Data: ["maize", "gauge"],
  Loaders: ["metal", "pour-loader"],
  Shaders: ["coal", "aurora-shader"],
};
/** Every category as a rib of glass. The one you point at opens up. */
export function Flutes() {
  const [open, setOpen] = useState("Cards");
  return (
    <ul className="flutes">
      {categories.slice(1).map((name) => {
        const [ink, slug] = ribs[name];
        const on = name === open;
        const count = catalog.filter((c) => c.category === name).length;
        return (
          <li key={name} data-ink={ink} data-open={on || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(name)}>
            <button type="button" className="flute-name" aria-expanded={on} aria-controls={`flute-${name}`} onClick={() => setOpen(name)}>
              <span>{name}</span>
            </button>
            <div id={`flute-${name}`} className="flute-open" inert={!on}>
              {on && (
                <>
                  <div className="flute-part">
                    <Demo slug={slug} ink={ink} color={catalog.find((c) => c.slug === slug)!.color} />
                  </div>
                  <a href={`/collections/${name.toLowerCase()}/`}>
                    See all {count} {name.toLowerCase()}
                    {name.endsWith("s") ? "" : " parts"}
                  </a>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const lights: Record<string, string[]> = {
  "All components": ["#ff8a5c", "#3b52ea", "#ffcb52"],
  Buttons: ["#ffcb52", "#e9492b", "#f29aa6"],
  Inputs: ["#8fd0a8", "#1f7a55", "#f2be3e"],
  Cards: ["#f29aa6", "#e9492b", "#ffcb52"],
  Media: ["#a9cbe6", "#4b1e3f", "#ff8a5c"],
  Navigation: ["#a9cbe6", "#2b3fd0", "#8fd0a8"],
  Overlays: ["#ff8a5c", "#e9492b", "#4b1e3f"],
  Feedback: ["#e6a5cf", "#7a2f66", "#ffcb52"],
  Chat: ["#a9b6ff", "#2b3fd0", "#f29aa6"],
  Text: ["#d9d4c7", "#17493b", "#f2be3e"],
  Data: ["#ffcb52", "#17493b", "#2b3fd0"],
  Loaders: ["#c3c9cd", "#5d6b78", "#ff8a5c"],
  Shaders: ["#f29aa6", "#2b3fd0", "#8fd0a8"],
};
/** The band behind the library's title. Its light changes with the category. */
export function GlassBand({ category }: { category: Category }) {
  const night = useTheme() === "dark";
  const ground = night ? "#121316" : "#eceff1";
  return (
    <div className="glass-band" aria-hidden="true" style={{ "--ground": ground } as CSSProperties}>
      <FlutedGlassShader rib={40} colors={[ground, ...lights[category]]} />
    </div>
  );
}
