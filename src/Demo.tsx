import { useEffect, useState, type ReactNode } from "react";
import { catalog, type Ink } from "./catalog";
import { fields, glyph, objects, type DemoProps } from "./demos";
import { figures } from "./parts/figures";
import { forms } from "./parts/forms";
import { messages } from "./parts/messages";
import { overlays } from "./parts/overlays";
import "./parts/everyday.css";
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
/** Waits, shows the real thing, and starts over, so the hand-over is easy to see. */
function Loading() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(!ready), ready ? 4200 : 2600);
    return () => clearTimeout(timer);
  }, [ready]);
  return (
    <div className="specimen">
      <div className="demo-profile">
        <SkeletonGroup
          label="Loading profile"
          delay={0}
          ready={
            ready && (
              <>
                <header>
                  <img src="/images/art/orchard.webp" alt="" />
                  <p>
                    <strong>Ngozi Adeyemi</strong>
                    <span>Printmaker, Porto</span>
                  </p>
                </header>
                <img src="/images/art/tide.webp" alt="A print of a wave at dusk" />
                <p>Low Tide, four-colour linocut. Edition of forty, nine left.</p>
              </>
            )
          }
        >
          <header>
            <Skeleton width={48} height={48} radius="50%" />
            <p>
              <Skeleton width={132} height={15} />
              <Skeleton width={104} height={13} />
            </p>
          </header>
          <Skeleton height={112} radius={14} />
          <p>
            <Skeleton width="96%" />
            <Skeleton width="58%" />
          </p>
        </SkeletonGroup>
      </div>
    </div>
  );
}

const jobs = ["Reading 48 receipts", "Matching trips", "Adding up the taxis", "Report ready"];
function Working({ title }: { title?: string }) {
  const [i, setI] = useState(0);
  const last = !title && i === jobs.length - 1;
  useEffect(() => {
    if (title) return;
    const timer = setTimeout(() => setI((i + 1) % jobs.length), last ? 2600 : 3000);
    return () => clearTimeout(timer);
  }, [i, last, title]);
  return (
    <div className="specimen specimen-large">
      <ShimmerText done={last}>{title || jobs[i]}</ShimmerText>
    </div>
  );
}

/** A till that keeps taking money, so the wheels have something to do. */
function Totals() {
  const [orders, setOrders] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setOrders((n) => (n + 1) % 40), 2600);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="specimen">
      <div className="stats">
        <div>
          <strong>
            <NumberTicker value={12480 + orders * 37} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
          </strong>
          <span className="stat-label">Taken today</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={318 + orders} />
          </strong>
          <span className="stat-label">Orders</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={0.984} format={{ style: "percent", minimumFractionDigits: 1 }} />
          </strong>
          <span className="stat-label">On time</span>
        </div>
      </div>
    </div>
  );
}

const live: Record<string, (p: DemoProps) => ReactNode> = {
  "mesh-gradient-shader": (p) => <MeshGradientShader speed={p.speed} />,
  "light-rays-shader": (p) => <LightRaysShader color={p.color} speed={p.speed} />,
  skeleton: () => <Loading />,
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
    <div className="demo-glass">
      {/* Scrolls under the bar, so there is always something for the glass to bend. */}
      <div className="demo-glass-page" tabIndex={0} role="region" aria-label="Sample page">
        <img src="/images/landscape.jpg" alt="A boathouse on a mountain lake" />
        <h3>Nine cabins, one lake, no signal</h3>
        <p>Scroll the page. The bar bends whatever passes under its edge.</p>
        <img src="/images/architecture.jpg" alt="A stepped glass building viewed from below" />
        <img src="/images/interior.jpg" alt="A bright living room with sculptural furniture" />
      </div>
      <GlassNav
        brand={
          <a href="#" onClick={(e) => e.preventDefault()}>
            Halo Cabins
          </a>
        }
        links={[
          { label: "Cabins", href: "#cabins" },
          { label: "The lake", href: "#lake", active: true },
          { label: "Seasons", href: "#seasons" },
          { label: "Getting here", href: "#travel" },
        ]}
        actions={
          <a href="#book" data-primary onClick={(e) => e.preventDefault()}>
            Book a stay
          </a>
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
      <div className="demo-tools">
        {(
          [
            ["Reply", "R", "M9 7 4 12l5 5M4 12h9a6 6 0 0 1 6 6v1"],
            ["Archive", "E", "M4 5h16v4H4zM5.500 9v10h13V9M10 13h4"],
            ["Remind me on Monday", "H", "M12 20.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15ZM12 9v4.200l2.700 1.800M4.500 5.500 7 3.500M19.500 5.500 17 3.500"],
            ["Delete", "#", "M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.300 10.500v5.500M13.700 10.500v5.500"],
          ] as const
        ).map(([name, key, icon]) => (
          <Tooltip key={name} content={name} shortcut={key}>
            <button type="button" aria-label={name}>
              {glyph(icon)}
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  ),
  "text-reveal": (p) => (
    <div className="specimen">
      <TextReveal as="h3" className="reveal-specimen" text={p.title || "We build tools for people who sweat the details, and it shows in every one of them."} />
    </div>
  ),
  "number-ticker": () => <Totals />,
  "otp-input": () => (
    <div className="specimen">
      <OtpInput
        errorText="That code did not match. Try 246810"
        onComplete={(code) => code === "246810" && toast("Code accepted", { description: "Return false from onComplete to refuse a code.", tone: "success" })}
      />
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
          defaultOpen={["clay"]}
          items={[
            { id: "clay", title: "Do I need to bring anything?", content: "Clothes you don't love. Clay, tools, and tea are here." },
            { id: "fire", title: "When can I collect my pots?", content: "Three weeks later. Glazing and two firings can't be hurried." },
            { id: "crack", title: "What if mine cracks?", content: "It happens to one in ten. Come back and throw another, free." },
          ]}
        />
      </div>
    </div>
  ),
  marquee: () => (
    <div className="specimen" style={{ paddingInline: 0 }}>
      <div style={{ width: "100%", minWidth: 0 }}>
        <Marquee label="Prints on the wall this month" duration={36}>
          {[
            ["tide", "Low Tide"],
            ["cactus", "Desert Radio"],
            ["orchard", "Half a Pear"],
            ["night-bus", "Night Bus"],
            ["hare", "Moon Hare"],
            ["swimmer", "Lane Four"],
          ].map(([file, title]) => (
            <figure key={file} style={{ width: 184, margin: 0 }}>
              <img src={`/images/art/${file}.webp`} alt="" style={{ display: "block", width: 184, height: 220, borderRadius: 10, objectFit: "cover" }} />
              <figcaption style={{ marginTop: 10, fontSize: 16, fontWeight: 550 }}>{title}</figcaption>
            </figure>
          ))}
        </Marquee>
      </div>
    </div>
  ),
  "image-compare": () => (
    <div className="specimen">
      <div style={{ width: "min(480px, 100%)" }}>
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
        Dinner will be
        <br />
        <WordRotator words={["at seven", "nearly ready", "a little late", "takeaway"]} />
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
  "shimmer-text": (p) => <Working title={p.title} />,
  "radar-sweep": (p) => <RadarSweep color={p.color} speed={p.speed} />,
  oscilloscope: (p) => <Oscilloscope color={p.color} speed={p.speed} />,

};

// None of these read the pointer position, so scaling them up is safe.
const small = new Set(
  "key-button ink-button like-button async-button undo-button hold-button copy-button speed-dial segmented-switch number-stepper star-rating live-island bottom-sheet tooltip confetti pour-loader cradle-loader toc-rail checklist rocker-switch shimmer-text".split(" "),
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
  const render = live[slug] ?? { ...fields, ...objects, ...forms, ...overlays, ...messages, ...figures }[slug];
  const surface = ink ?? item.ink;
  return (
    <div className="stage" data-ink={surface} data-small={small.has(slug) || undefined}>
      {surface && !live[slug] ? <div className="specimen">{render({ color, speed, title, image })}</div> : render({ color, speed, title, image })}
    </div>
  );
}
