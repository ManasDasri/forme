import type { ReactNode } from "react";
import { catalog, type Ink } from "./catalog";
import { fields, glyph, objects, type DemoProps } from "./demos";
import { DitherShader } from "./registry/dither-shader";
import { HorizonShader } from "./registry/horizon-shader";
import { AuroraShader } from "./registry/aurora-shader";
import { HoldButton } from "./registry/hold-button";
import { WordRotator } from "./registry/word-rotator";
import { CommandPalette } from "./registry/command-palette";
import { SegmentedSwitch } from "./registry/segmented-switch";
import { SignalSlider } from "./registry/signal-slider";
import { ShimmerText } from "./registry/shimmer-text";
import { ContoursShader } from "./registry/contours-shader";
import { Dock } from "./registry/dock";
import { GlassNav } from "./registry/glass-nav";
import { AnimatedTabs } from "./registry/animated-tabs";
import { toast } from "./registry/toast";
import { Tooltip } from "./registry/tooltip";
import { TextReveal } from "./registry/text-reveal";
import { NumberTicker } from "./registry/number-ticker";
import { OtpInput } from "./registry/otp-input";
import { CopyButton } from "./registry/copy-button";
import { Accordion } from "./registry/accordion";
import { Marquee } from "./registry/marquee";
import { ImageCompare } from "./registry/image-compare";
import { MeshGradientShader } from "./registry/mesh-gradient-shader";
import { LightRaysShader } from "./registry/light-rays-shader";
import { Skeleton, SkeletonGroup } from "./registry/skeleton";
import { RadarSweep } from "./registry/radar-sweep";
import { Oscilloscope } from "./registry/oscilloscope";

const dockIcons = {
  Home: glyph("M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"),
  Search: glyph("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4"),
  Projects: glyph("M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"),
  Inbox: glyph("M4 13h4l2 3h4l2-3h4M4 13l2-7h12l2 7v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"),
  Calendar: glyph("M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 5h16M8 3v4m8-4v4"),
  Settings: glyph("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7-3 2-1-1-3-2 .5-1.5-1.5L17 5l-3-1-1 2h-2L10 4 7 5l.5 2L6 8.5 4 8l-1 3 2 1v0l-2 1 1 3 2-.5 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3z"),
};
const live: Record<string, (p: DemoProps) => ReactNode> = {
  "mesh-gradient-shader": (p) => <MeshGradientShader speed={p.speed} />,
  "light-rays-shader": (p) => <LightRaysShader color={p.color} speed={p.speed} />,
  skeleton: () => (
    <div className="specimen">
      <div className="specimen-card skeleton-card">
        <SkeletonGroup label="Loading profile">
          <div className="skeleton-head">
            <Skeleton width={44} height={44} radius="50%" />
            <div className="skeleton-lines">
              <Skeleton width="55%" height={13} />
              <Skeleton width="35%" height={11} />
            </div>
          </div>
          <Skeleton height={84} radius={12} />
          <Skeleton width="92%" />
          <Skeleton width="78%" />
        </SkeletonGroup>
      </div>
    </div>
  ),
  dock: () => (
    <div className="specimen dock-specimen">
      <Dock
        items={Object.entries(dockIcons).map(([label, icon], i) => ({
          label,
          icon,
          active: i === 0,
          onClick: () => toast(label, { description: "Dock items are real links or buttons." }),
        }))}
      />
    </div>
  ),
  "glass-nav": () => (
    <div className="glass-specimen">
      <span className="glass-blob glass-blob-a" aria-hidden="true" />
      <span className="glass-blob glass-blob-b" aria-hidden="true" />
      <p className="glass-backdrop-text" aria-hidden="true">
        Glass that bends
        <br />
        what's behind it
      </p>
      <GlassNav
        brand={
          <a href="#" onClick={(e) => e.preventDefault()}>
            <span className="glass-logo" aria-hidden="true" /> Halo Studio
          </a>
        }
        links={[
          { label: "Services", href: "#services" },
          { label: "Process", href: "#process", active: true },
          { label: "Lab", href: "#lab" },
          { label: "Pricing", href: "#pricing" },
        ]}
        actions={
          <>
            <button type="button" aria-label="Open command menu" onClick={() => toast("Command menu", { description: "Wire this to your own palette." })}>
              ⌘K
            </button>
            <a href="#start" data-primary onClick={(e) => e.preventDefault()}>
              Start a project
            </a>
          </>
        }
      />
    </div>
  ),
  "animated-tabs": () => (
    <div className="specimen">
      <div className="specimen-wide">
        <AnimatedTabs
          label="Plan details"
          tabs={[
            { id: "overview", label: "Overview", content: <p>Everything you need to ship a polished interface, in one place.</p> },
            { id: "pricing", label: "Pricing", content: <p>Free for every component. Keep the source, change anything.</p> },
            { id: "keys", label: "Keyboard", content: <p>Home jumps to the first tab and End to the last.</p> },
            { id: "faq", label: "FAQ", content: <p>Use the arrow keys, Home, and End to move between tabs.</p> },
          ]}
        />
      </div>
    </div>
  ),
  toast: () => (
    <div className="specimen">
      <div className="specimen-card toast-scene">
        <div className="toast-scene-row">
          <div>
            <strong>Launch checklist</strong>
            <span>Edited 2 minutes ago</span>
          </div>
          <button className="toast-scene-button is-primary" onClick={() => toast("Changes saved", { description: "Launch checklist is up to date.", tone: "success" })}>
            Save
          </button>
        </div>
        <div className="toast-scene-row">
          <div>
            <strong>Q3 report.pdf</strong>
            <span>2.4 MB</span>
          </div>
          <button
            className="toast-scene-button"
            onClick={() =>
              toast("File deleted", {
                description: "Q3 report.pdf",
                action: { label: "Undo", onClick: () => toast("File restored", { tone: "success" }) },
              })
            }
          >
            Delete
          </button>
        </div>
        <div className="toast-scene-row">
          <div>
            <strong>Production</strong>
            <span>Build 412</span>
          </div>
          <button className="toast-scene-button" onClick={() => toast("Deploy failed", { description: "Build 412 exited with code 1.", tone: "error" })}>
            Deploy
          </button>
        </div>
      </div>
    </div>
  ),
  tooltip: () => (
    <div className="specimen">
      <div className="row">
        <Tooltip content="Copy link to this page">
          <button className="btn btn-secondary">Share</button>
        </Tooltip>
        <Tooltip content="Saved drafts stay for 30 days" side="bottom">
          <button className="btn btn-secondary">Drafts</button>
        </Tooltip>
        <Tooltip content="Archive (E)">
          <button className="btn btn-secondary">Archive</button>
        </Tooltip>
      </div>
    </div>
  ),
  "text-reveal": (p) => (
    <div className="specimen">
      <TextReveal as="h3" className="reveal-specimen" text={p.title || "We build tools for people who sweat the details, and it shows in every one of them."} />
    </div>
  ),
  "number-ticker": () => (
    <div className="specimen">
      <div className="stats">
        <div>
          <strong>
            <NumberTicker value={12480} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
          </strong>
          <span className="stat-label">Monthly revenue</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={0.9987} format={{ style: "percent", minimumFractionDigits: 2 }} />
          </strong>
          <span className="stat-label">Uptime</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={1240000} format={{ notation: "compact", maximumFractionDigits: 1 }} />
          </strong>
          <span className="stat-label">Requests</span>
        </div>
      </div>
    </div>
  ),
  "otp-input": () => (
    <div className="specimen">
      <OtpInput onComplete={(code) => toast("Code entered", { description: `${code}. Wire onComplete to your check.`, tone: "success" })} />
    </div>
  ),
  "copy-button": () => (
    <div className="specimen">
      <div className="code-line">
        <code>npm create vite@latest</code>
        <CopyButton value="npm create vite@latest" label="Copy command" />
      </div>
    </div>
  ),
  accordion: () => (
    <div className="specimen">
      <div className="specimen-wide">
        <Accordion
          defaultOpen={["free"]}
          items={[
            { id: "free", title: "Is everything really free?", content: "Yes. Every component installs with its full source, and nothing phones home." },
            { id: "frameworks", title: "Which frameworks does it work with?", content: "Any React app. It has been installed and tested in Next.js and Vite projects." },
            { id: "themes", title: "Will it match my site?", content: "Components like this one draw from your text color, so they follow light and dark pages." },
            { id: "a11y", title: "What about accessibility?", content: "Real buttons, labelled regions, and closed panels that keyboard focus skips." },
          ]}
        />
      </div>
    </div>
  ),
  marquee: () => (
    <div className="specimen">
      <div className="specimen-wide" style={{ width: "100%" }}>
        <Marquee label="Teams using the product" duration={28}>
          {["Northwind", "Lumen", "Halcyon", "Parallax", "Quill & Co", "Meridian", "Arcadia", "Foundry"].map((name) => (
            <span key={name} className="wordmark-chip">
              {name}
            </span>
          ))}
        </Marquee>
      </div>
    </div>
  ),
  "image-compare": () => (
    <div className="specimen">
      <div className="specimen-wide">
        <ImageCompare
          before="/images/landscape-raw.jpg"
          beforeAlt="Mountains reflected in a lake, as shot: flat and grey"
          after="/images/landscape.jpg"
          afterAlt="The same photo after color grading, with deep blues and warm light"
          beforeLabel="As shot"
          afterLabel="Graded"
        />
      </div>
    </div>
  ),
  "dither-shader": (p) => <DitherShader color={p.color} speed={p.speed} />,
  "horizon-shader": (p) => <HorizonShader color={p.color} speed={p.speed} />,
  "aurora-shader": (p) => <AuroraShader color={p.color} speed={p.speed} />,
  "contours-shader": (p) => <ContoursShader color={p.color} speed={p.speed} />,
  "hold-button": (p) => (
    <div className="specimen">
      <HoldButton onConfirm={() => toast("Confirmed", { description: "Wire onConfirm to your action." })}>{p.title || "Hold to deploy"}</HoldButton>
    </div>
  ),
  "word-rotator": () => (
    <div className="specimen">
      <h3 className="rotator-specimen">
        Build interfaces <WordRotator words={["faster", "together", "that feel alive the moment they load", "people remember"]} />
      </h3>
    </div>
  ),
  "command-palette": () => (
    <div className="specimen">
      <CommandPalette
        placeholder="Search commands"
        commands={[
          { id: "deploy", label: "Deploy to production", group: "Project", shortcut: "D" },
          { id: "invite", label: "Invite a teammate", group: "Team", shortcut: "I" },
          { id: "logs", label: "Open live logs", group: "Project", shortcut: "L" },
          { id: "theme", label: "Switch theme", group: "Settings", shortcut: "T" },
          { id: "keys", label: "Rotate API keys", group: "Settings" },
        ]}
      />
    </div>
  ),
  "segmented-switch": () => (
    <div className="specimen">
      <SegmentedSwitch label="Billing period" options={["Monthly", "Yearly", "Lifetime"]} />
    </div>
  ),
  "signal-slider": (p) => (
    <div className="specimen">
      <SignalSlider label="Output level" defaultValue={62} color={p.color} format={(v) => `${v}%`} />
    </div>
  ),
  "shimmer-text": (p) => (
    <div className="specimen specimen-large">
      <ShimmerText>{p.title || "Generating your report"}</ShimmerText>
    </div>
  ),
  "radar-sweep": (p) => <RadarSweep color={p.color} speed={p.speed} />,
  oscilloscope: (p) => <Oscilloscope color={p.color} speed={p.speed} />,

};

// None of these read the pointer position, so scaling them up is safe.
const small = new Set(
  "key-button ink-button like-button async-button undo-button hold-button copy-button speed-dial segmented-switch number-stepper star-rating reaction-bar live-island bottom-sheet tooltip confetti pour-loader cradle-loader toc-rail checklist rocker-switch shimmer-text".split(" "),
);

// Solid objects can sit straight on the blocks. Anything with loose text gets smooth ink around it.
const solid = new Set(
  "key-button slide-button async-button undo-button speed-dial theme-toggle rocker-switch wheel-picker date-range number-stepper swatch-fan sortable-list command-palette holo-card book envelope folder-card ticket photo-fan loupe image-compare notebook-tabs dock live-island confetti reaction-bar bottom-sheet toast split-flap fridge-magnets gauge skeleton".split(" "),
);

export function Demo({
  slug,
  title,
  image,
  color,
  speed = 1,
  ink,
}: {
  slug: string;
  title?: string;
  image?: string;
  color?: string;
  speed?: number;
  ink?: Ink;
}) {
  const item = catalog.find((c) => c.slug === slug)!;
  const render = live[slug] ?? fields[slug] ?? objects[slug];
  const surface = ink ?? item.ink;
  return (
    <div className="stage" data-ink={surface} data-small={small.has(slug) || undefined} data-smooth={!solid.has(slug) || undefined}>
      {surface && !live[slug] ? <div className="specimen">{render({ color, speed, title, image })}</div> : render({ color, speed, title, image })}
    </div>
  );
}
