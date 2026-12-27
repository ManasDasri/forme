import { useEffect, useState, type ReactNode } from "react";
import { ActivityGrid } from "./registry/activity-grid";
import { AsyncButton } from "./registry/async-button";
import { Book } from "./registry/book";
import { BottomSheet } from "./registry/bottom-sheet";
import { CardStack } from "./registry/card-stack";
import { Checklist } from "./registry/checklist";
import { Confetti } from "./registry/confetti";
import { Countdown } from "./registry/countdown";
import { CoverFlow } from "./registry/cover-flow";
import { CradleLoader } from "./registry/cradle-loader";
import { DateRange } from "./registry/date-range";
import { Envelope } from "./registry/envelope";
import { FileDrop } from "./registry/file-drop";
import { FlutedGlassShader } from "./registry/fluted-glass-shader";
import { FolderCard } from "./registry/folder-card";
import { FridgeMagnets } from "./registry/fridge-magnets";
import { Gauge } from "./registry/gauge";
import { HalftoneShader } from "./registry/halftone-shader";
import { HighlightText } from "./registry/highlight-text";
import { HoloCard } from "./registry/holo-card";
import { InkButton } from "./registry/ink-button";
import { KeyButton } from "./registry/key-button";
import { Knob } from "./registry/knob";
import { LikeButton } from "./registry/like-button";
import { LiveIsland } from "./registry/live-island";
import { Loupe } from "./registry/loupe";
import { MarbleShader } from "./registry/marble-shader";
import { MoodSlider } from "./registry/mood-slider";
import { NotebookTabs } from "./registry/notebook-tabs";
import { NumberStepper } from "./registry/number-stepper";
import { PasswordInput } from "./registry/password-input";
import { PaymentCard } from "./registry/payment-card";
import { PhotoFan } from "./registry/photo-fan";
import { PourLoader } from "./registry/pour-loader";
import { ProximityType } from "./registry/proximity-type";
import { ReactionBar } from "./registry/reaction-bar";
import { RockerSwitch } from "./registry/rocker-switch";
import { RulerPicker } from "./registry/ruler-picker";
import { SignaturePad } from "./registry/signature-pad";
import { SlideButton } from "./registry/slide-button";
import { SortableList } from "./registry/sortable-list";
import { SparkChart } from "./registry/spark-chart";
import { SpeedDial } from "./registry/speed-dial";
import { SplitFlap } from "./registry/split-flap";
import { StarRating } from "./registry/star-rating";
import { SwatchFan } from "./registry/swatch-fan";
import { TagInput } from "./registry/tag-input";
import { TypeBed } from "./registry/type-bed";
import { TypeWall } from "./registry/type-wall";
import { ThemeToggle } from "./registry/theme-toggle";
import { Ticket } from "./registry/ticket";
import { TocRail } from "./registry/toc-rail";
import { toast } from "./registry/toast";
import { UndoButton } from "./registry/undo-button";
import { VinylPlayer } from "./registry/vinyl-player";
import { WheelPicker } from "./registry/wheel-picker";

export type DemoProps = { color?: string; speed: number; title?: string; image?: string };

export const glyph = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const art = (name: string) => <img src={`/images/art/${name}.webp`} alt="" draggable={false} />;
const pad = (n: number) => String(n).padStart(2, "0");
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const cities = ["Lisbon", "Osaka", "Nairobi", "Reykjavik", "Goa"];
function Departures({ title }: { title?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (title) return;
    const id = setInterval(() => setI((n) => (n + 1) % cities.length), 4200);
    return () => clearInterval(id);
  }, [title]);
  return <SplitFlap text={title || cities[i]} length={title ? Math.max(4, Math.min(12, title.length)) : 9} className="demo-flap" />;
}

function Island() {
  const views: [string, ReactNode][] = [
    ["timer", <span className="demo-island-row"><b>12:48</b> Focus session</span>],
    [
      "call",
      <span className="demo-island-row is-call">
        <i>MO</i>
        <span>
          <small>Incoming call</small>
          Mira Okafor
        </span>
        <em className="is-no">{glyph("m7 7 10 10M17 7 7 17")}</em>
        <em className="is-yes">{glyph("m5 12.5 4.5 4.5L19 7.5")}</em>
      </span>,
    ],
    ["done", <span className="demo-island-row">{glyph("m5 12.5 4.5 4.5L19 7.5")} Delivered to your door</span>],
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % views.length), 2600);
    return () => clearInterval(id);
  }, [views.length]);
  return <LiveIsland view={views[i][0]}>{views[i][1]}</LiveIsland>;
}

function Pour({ color }: { color?: string }) {
  const [value, setValue] = useState(22);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 13))), 1100);
    return () => clearInterval(id);
  }, []);
  return <PourLoader value={value} label="Brewing" color={color} />;
}

function Pressure() {
  const [value, setValue] = useState(62);
  useEffect(() => {
    const id = setInterval(() => setValue(Math.round(30 + Math.random() * 62)), 2400);
    return () => clearInterval(id);
  }, []);
  return <Gauge label="Pressure" value={value} unit="psi" redFrom={80} />;
}

function Sheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="demo-solid" onClick={() => setOpen(true)}>
        Share this trip
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Share this trip">
        <ul className="demo-sheet-list">
          {["Copy link", "Send by message", "Add to calendar", "Print the itinerary"].map((label) => (
            <li key={label}>
              <button type="button" onClick={() => setOpen(false)}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </>
  );
}

function Outline() {
  const [active, setActive] = useState("prepare");
  return (
    <TocRail
      active={active}
      onSelect={setActive}
      items={[
        { id: "intro", label: "Before you start" },
        { id: "prepare", label: "Prepare the dough" },
        { id: "rest", label: "Let it rest", level: 2 },
        { id: "shape", label: "Shape the loaf", level: 2 },
        { id: "bake", label: "Bake" },
        { id: "store", label: "Keep it fresh" },
      ]}
    />
  );
}

function Admission({ color }: { color?: string }) {
  const [torn, setTorn] = useState(false);
  useEffect(() => {
    if (!torn) return;
    const id = setTimeout(() => setTorn(false), 3200);
    return () => clearTimeout(id);
  }, [torn]);
  return (
    <Ticket
      title="Night Garden"
      detail="Open-air cinema, doors at 19:00"
      color={color}
      torn={torn}
      onTear={() => setTorn(true)}
      facts={[
        { label: "Row", value: "F" },
        { label: "Seat", value: "12" },
        { label: "Gate", value: "West" },
      ]}
    />
  );
}

function Rate({ color }: { color?: string }) {
  return <Knob label="Gain" defaultValue={64} color={color} />;
}

// The same shape every visit: a made-up season with quiet weekends.
const season = Array.from({ length: 26 * 7 }, (_, i) => {
  const wave = Math.sin(i / 9) + Math.sin(i / 23 + 2) + 1.2;
  const weekend = i % 7 === 0 || i % 7 === 6;
  return {
    date: new Date(Date.UTC(2026, 5, 7 + i)).toISOString().slice(0, 10),
    count: Math.max(0, Math.round(wave * 4 + ((i * 37) % 7) - 4 - (weekend ? 5 : 0))),
  };
});
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const balance = Array.from({ length: 48 }, (_, i) => ({
  label: `${months[Math.floor(i / 4)]}, week ${(i % 4) + 1}`,
  value: Math.round(4200 + i * 46 + Math.sin(i / 3.1) * 340 + Math.sin(i / 1.3) * 120 + 420 / (1 + Math.exp((26 - i) / 1.8))),
}));
const newYear = new Date(new Date().getFullYear() + 1, 0, 1).getTime();

const notes = [
  { text: "The first tool our whole team opens before coffee.", who: "Noor, studio lead", ink: "maize" },
  { text: "I moved everything over in one evening. No regrets.", who: "Teo, illustrator", ink: "paper" },
  { text: "It feels like someone thought about every corner.", who: "Ines, architect", ink: "blush" },
  { text: "My clients notice. That almost never happens.", who: "Sam, designer", ink: "sky" },
];

/** Previews for the tactile pieces. Each sits on the ink named in the catalog. */
export const objects: Record<string, (p: DemoProps) => ReactNode> = {
  "key-button": (p) => (
    <div className="demo-keys">
      <KeyButton legend="esc" color="#e9492b" ink="#fff" aria-label="Escape">
        &nbsp;
      </KeyButton>
      <KeyButton legend="⌘">K</KeyButton>
      <KeyButton legend="↵" color="#2b3fd0" ink="#fff" className="demo-key-wide">
        {p.title || "Enter"}
      </KeyButton>
    </div>
  ),
  "slide-button": () => <SlideButton label="Slide to pay $48" doneLabel="Paid. Enjoy the show" resetAfter={3000} />,
  "like-button": () => <LikeButton count={2418} />,
  "async-button": (p) => <AsyncButton onAction={() => wait(1600)}>{p.title || "Save changes"}</AsyncButton>,
  "undo-button": () => <UndoButton seconds={5} resetAfter={2400} />,
  "ink-button": (p) => <InkButton>{p.title || "Start a project"}</InkButton>,
  "speed-dial": () => (
    <div className="demo-dial">
      <SpeedDial
        actions={[
          { label: "Photo", icon: glyph("M4 8h3l1.5-2.5h7L17 8h3v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z") },
          { label: "Note", icon: glyph("M6 4h12v11l-5 5H6zM13 20v-5h5M9 9h6") },
          { label: "Voice", icon: glyph("M12 15a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm-6-3a6 6 0 0 0 12 0M12 18v3") },
          { label: "Place", icon: glyph("M12 21c4.5-4.6 7-8 7-11a7 7 0 0 0-14 0c0 3 2.5 6.4 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z") },
        ]}
      />
    </div>
  ),
  knob: (p) => <Rate color={p.color} />,
  "mood-slider": () => <MoodSlider label="How was your visit?" defaultValue={82} />,
  "theme-toggle": () => <ThemeToggle className="demo-sky" />,
  "date-range": () => <DateRange defaultValue={{ start: new Date(2027, 2, 9), end: new Date(2027, 2, 14) }} />,
  "swatch-fan": () => (
    <SwatchFan
      label="Wall color"
      defaultValue="Harbour"
      swatches={[
        { name: "Clay", color: "#c4552f" },
        { name: "Apricot", color: "#f0a35c" },
        { name: "Butter", color: "#f3cf64" },
        { name: "Moss", color: "#5e7a48" },
        { name: "Harbour", color: "#2f6f86" },
        { name: "Ink", color: "#2a3a8c" },
        { name: "Damson", color: "#6b2f56" },
      ]}
    />
  ),
  "rocker-switch": () => (
    <div className="row">
      <RockerSwitch label="Studio lights" defaultChecked />
      <RockerSwitch label="Fan" />
    </div>
  ),
  "wheel-picker": () => (
    <WheelPicker
      label="Alarm"
      columns={[
        { label: "Hour", options: Array.from({ length: 12 }, (_, i) => String(i + 1)), defaultIndex: 6 },
        { label: "Minute", options: Array.from({ length: 60 }, (_, i) => pad(i)), defaultIndex: 30 },
        { label: "Half of day", options: ["AM", "PM"] },
      ]}
    />
  ),
  "ruler-picker": () => <RulerPicker label="Weight" min={40} max={120} step={0.5} unit="kg" defaultValue={68} />,
  "file-drop": () => <FileDrop />,
  "payment-card": () => <PaymentCard />,
  "number-stepper": () => <NumberStepper label="Guests" min={1} max={24} defaultValue={4} />,
  "signature-pad": (p) => <SignaturePad color={p.color} />,
  checklist: () => (
    <Checklist label="Before the trip" defaultDone={["Renew passport"]} items={["Renew passport", "Water the ferns", "Charge the camera", "Pack one good book"]} />
  ),
  "sortable-list": () => (
    <SortableList
      label="Tonight's playlist"
      items={[
        { id: "a", label: "Low Tide" },
        { id: "b", label: "Night Bus" },
        { id: "c", label: "Half a Pear" },
        { id: "d", label: "Lane Four" },
      ]}
    />
  ),
  "star-rating": () => <StarRating label="Rate your stay" defaultValue={4} />,
  "tag-input": () => <TagInput label="What do you make?" defaultTags={["Posters", "Type", "Ceramics"]} />,
  "password-input": () => <PasswordInput label="New password" />,
  ticket: (p) => <Admission color={p.color} />,
  "holo-card": () => (
    <HoloCard className="demo-holo">
      {art("hare")}
      <p>
        <strong>Moon Hare</strong>
        <span>Leaps once every blue moon</span>
      </p>
    </HoloCard>
  ),
  envelope: () => (
    <Envelope>
      <p className="demo-letter">
        <strong>You're invited</strong>
        <span>Supper in the orchard, Saturday at seven. Bring a coat and a story.</span>
        <span>With love, Mira</span>
      </p>
    </Envelope>
  ),
  "vinyl-player": (p) => <VinylPlayer title="Low Tide" artist="The Harbour" cover="/images/art/tide.webp" color={p.color} />,
  "folder-card": (p) => (
    <FolderCard
      href="#folder"
      onClick={(e) => e.preventDefault()}
      title="Summer posters"
      detail="12 files"
      color={p.color}
      papers={[art("swimmer"), art("cactus"), art("orchard")]}
    />
  ),
  book: (p) => (
    <Book title="Field Notes on Weather" author="Ida Moreau" color={p.color}>
      <p>
        The rain came sideways that spring, and everyone on the island learned to read the sky before breakfast.
      </p>
    </Book>
  ),
  "card-stack": () => (
    <CardStack label="Reviews">
      {notes.map((n) => (
        <blockquote key={n.who} className="demo-note" data-ink={n.ink}>
          <p>{n.text}</p>
          <footer>{n.who}</footer>
        </blockquote>
      ))}
    </CardStack>
  ),
  "cover-flow": () => (
    <CoverFlow
      label="Records"
      start={2}
      items={[
        { id: "cactus", title: "Desert Radio", cover: art("cactus") },
        { id: "bus", title: "Night Bus", cover: art("night-bus") },
        { id: "tide", title: "Low Tide", cover: art("tide") },
        { id: "pear", title: "Half a Pear", cover: art("orchard") },
        { id: "swim", title: "Lane Four", cover: art("swimmer") },
      ]}
    />
  ),
  "photo-fan": () => (
    <PhotoFan
      photos={[
        { src: "/images/architecture.jpg", alt: "A stepped glass building viewed from below", caption: "Monday" },
        { src: "/images/interior.jpg", alt: "A bright living room with sculptural furniture", caption: "The flat" },
        { src: "/images/landscape.jpg", alt: "Mountains reflected in a lake", caption: "The lake" },
        { src: "/images/art/orchard.webp", alt: "A print of a pear cut in half", caption: "Market day" },
      ]}
    />
  ),
  loupe: () => <Loupe src="/images/landscape.jpg" alt="A wooden boathouse on a mountain lake" />,
  "notebook-tabs": () => (
    <NotebookTabs
      tabs={[
        { id: "plan", label: "Plan", content: <p>Two days on the coast, one in the hills. Leave room for getting lost.</p> },
        { id: "food", label: "Food", content: <p>The bakery by the harbour sells out by nine. Go early, buy two.</p> },
        { id: "maps", label: "Maps", content: <p>Trail 14 is closed until April. Take the old mill road instead.</p> },
        { id: "costs", label: "Costs", content: <p>Train 48, cabin 210, pastries: better not to count.</p> },
      ]}
    />
  ),
  "toc-rail": () => <Outline />,
  "live-island": () => <Island />,
  confetti: (p) => (
    <Confetti>
      <button type="button" className="demo-solid is-light">
        {p.title || "Finish setup"}
      </button>
    </Confetti>
  ),
  "reaction-bar": () => (
    <ReactionBar
      defaultMine={["Laugh"]}
      reactions={[
        { icon: "love", name: "Love", count: 24 },
        { icon: "fire", name: "Fire", count: 12 },
        { icon: "laugh", name: "Laugh", count: 8 },
        { icon: "wow", name: "Wow", count: 5 },
        { icon: "grow", name: "Keep going", count: 3 },
      ]}
    />
  ),
  "bottom-sheet": () => <Sheet />,
  "type-wall": (p) => <TypeWall text={p.title || "forme"} wall="#f3efe8" colors={["#e9492b", "#2b3fd0", "#f2be3e", "#17493b", "#e88f9b"]} />,
  "split-flap": (p) => <Departures title={p.title} />,
  "fridge-magnets": (p) => (
    <div style={{ display: "contents", ["--forme-magnets-size" as string]: "150px" }}>
      <FridgeMagnets key={p.title} text={p.title || "play"} />
    </div>
  ),
  "highlight-text": (p) => (
    <p className="demo-prose">
      A good tool does its job and then <HighlightText color={p.color}>gets out of the way</HighlightText>. A great one makes you{" "}
      <HighlightText color={p.color} delay={0.7}>
        want to use it again
      </HighlightText>
      .
    </p>
  ),
  "proximity-type": (p) => <ProximityType className="demo-near" text={p.title || "Come closer"} />,
  countdown: () => <Countdown to={newYear} label="Time until the new year" doneLabel="Happy new year" />,
  "spark-chart": () => <SparkChart label="Savings" points={balance} format={(v) => `$${v.toLocaleString("en-US")}`} />,
  gauge: () => <Pressure />,
  "activity-grid": (p) => <ActivityGrid days={season} unit="pages written" color={p.color} />,
  "pour-loader": (p) => <Pour color={p.color} />,
  "cradle-loader": () => <CradleLoader size={150} />,
};

/** Shaders fill their box, so they bring their own background. */
export const fields: Record<string, (p: DemoProps) => ReactNode> = {
  "type-bed": (p) => (
    <TypeBed
      src={p.image || "/images/art/swimmer.webp"}
      relief={p.image?.endsWith("day.webp") || p.image?.endsWith("night.webp") ? "/images/art/relief.webp" : undefined}
      cell={13}
      label="A mosaic of glazed blocks"
    />
  ),
  "fluted-glass-shader": (p) => <FlutedGlassShader speed={p.speed} />,
  "marble-shader": (p) => <MarbleShader speed={p.speed} />,
  "halftone-shader": (p) => <HalftoneShader speed={p.speed} />,
};
export { toast };
