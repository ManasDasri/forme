"use client";
// One sample render per component, used by the install smoke test in CI.
// scripts/smoke.test.mjs fails if a catalog component has no entry here.
import type { ReactNode } from "react";
import { HorizonShader } from "@/components/forme/horizon-shader";
import { HoldButton } from "@/components/forme/hold-button";
import { RadarSweep } from "@/components/forme/radar-sweep";
import { CommandPalette } from "@/components/forme/command-palette";
import { SegmentedSwitch } from "@/components/forme/segmented-switch";
import { SignalSlider } from "@/components/forme/signal-slider";
import { ShimmerText } from "@/components/forme/shimmer-text";
import { Dock } from "@/components/forme/dock";
import { GlassNav } from "@/components/forme/glass-nav";
import { AnimatedTabs } from "@/components/forme/animated-tabs";
import { Toaster, toast } from "@/components/forme/toast";
import { Tooltip } from "@/components/forme/tooltip";
import { TextReveal } from "@/components/forme/text-reveal";
import { NumberTicker } from "@/components/forme/number-ticker";
import { OtpInput } from "@/components/forme/otp-input";
import { CopyButton } from "@/components/forme/copy-button";
import { Accordion } from "@/components/forme/accordion";
import { Marquee } from "@/components/forme/marquee";
import { ImageCompare } from "@/components/forme/image-compare";
import { MeshGradientShader } from "@/components/forme/mesh-gradient-shader";
import { LightRaysShader } from "@/components/forme/light-rays-shader";
import { Skeleton, SkeletonGroup } from "@/components/forme/skeleton";
import { WordRotator } from "@/components/forme/word-rotator";
import { Oscilloscope } from "@/components/forme/oscilloscope";
import { AuroraShader } from "@/components/forme/aurora-shader";
import { DitherShader } from "@/components/forme/dither-shader";
import { ContoursShader } from "@/components/forme/contours-shader";
import { KeyButton } from "@/components/forme/key-button";
import { SlideButton } from "@/components/forme/slide-button";
import { LikeButton } from "@/components/forme/like-button";
import { AsyncButton } from "@/components/forme/async-button";
import { UndoButton } from "@/components/forme/undo-button";
import { InkButton } from "@/components/forme/ink-button";
import { SpeedDial } from "@/components/forme/speed-dial";
import { ThemeToggle } from "@/components/forme/theme-toggle";
import { RockerSwitch } from "@/components/forme/rocker-switch";
import { Knob } from "@/components/forme/knob";
import { RulerPicker } from "@/components/forme/ruler-picker";
import { WheelPicker } from "@/components/forme/wheel-picker";
import { StarRating } from "@/components/forme/star-rating";
import { MoodSlider } from "@/components/forme/mood-slider";
import { TagInput } from "@/components/forme/tag-input";
import { PasswordInput } from "@/components/forme/password-input";
import { NumberStepper } from "@/components/forme/number-stepper";
import { DateRange } from "@/components/forme/date-range";
import { SwatchFan } from "@/components/forme/swatch-fan";
import { FileDrop } from "@/components/forme/file-drop";
import { Checklist } from "@/components/forme/checklist";
import { PaymentCard } from "@/components/forme/payment-card";
import { SignaturePad } from "@/components/forme/signature-pad";
import { SortableList } from "@/components/forme/sortable-list";
import { FolderCard } from "@/components/forme/folder-card";
import { Ticket } from "@/components/forme/ticket";
import { CardStack } from "@/components/forme/card-stack";
import { HoloCard } from "@/components/forme/holo-card";
import { VinylPlayer } from "@/components/forme/vinyl-player";
import { Book } from "@/components/forme/book";
import { Envelope } from "@/components/forme/envelope";
import { PhotoFan } from "@/components/forme/photo-fan";
import { CoverFlow } from "@/components/forme/cover-flow";
import { Loupe } from "@/components/forme/loupe";
import { TocRail } from "@/components/forme/toc-rail";
import { NotebookTabs } from "@/components/forme/notebook-tabs";
import { Confetti } from "@/components/forme/confetti";
import { ReactionBar } from "@/components/forme/reaction-bar";
import { LiveIsland } from "@/components/forme/live-island";
import { BottomSheet } from "@/components/forme/bottom-sheet";
import { SplitFlap } from "@/components/forme/split-flap";
import { HighlightText } from "@/components/forme/highlight-text";
import { ProximityType } from "@/components/forme/proximity-type";
import { Countdown } from "@/components/forme/countdown";
import { FridgeMagnets } from "@/components/forme/fridge-magnets";
import { ActivityGrid } from "@/components/forme/activity-grid";
import { Gauge } from "@/components/forme/gauge";
import { SparkChart } from "@/components/forme/spark-chart";
import { CradleLoader } from "@/components/forme/cradle-loader";
import { PourLoader } from "@/components/forme/pour-loader";
import { AvatarStack } from "@/components/forme/avatar-stack";
import { BarChart } from "@/components/forme/bar-chart";
import { ChatThread } from "@/components/forme/chat-thread";
import { Combobox } from "@/components/forme/combobox";
import { ContextMenu } from "@/components/forme/context-menu";
import { DataTable } from "@/components/forme/data-table";
import { DonutChart } from "@/components/forme/donut-chart";
import { DropdownMenu } from "@/components/forme/dropdown-menu";
import { ModalDialog } from "@/components/forme/modal-dialog";
import { OrderTracker } from "@/components/forme/order-tracker";
import { Pagination } from "@/components/forme/pagination";
import { PlanCard } from "@/components/forme/plan-card";
import { Popover } from "@/components/forme/popover";
import { ProductCard } from "@/components/forme/product-card";
import { PromptBox } from "@/components/forme/prompt-box";
import { RadioCards } from "@/components/forme/radio-cards";
import { RangeSlider } from "@/components/forme/range-slider";
import { SelectMenu } from "@/components/forme/select-menu";
import { SidePanel } from "@/components/forme/side-panel";
import { TextField } from "@/components/forme/text-field";
import { TimeSlots } from "@/components/forme/time-slots";
import { UsageMeter } from "@/components/forme/usage-meter";
import { VoiceNote } from "@/components/forme/voice-note";
import { TypeWall } from "@/components/forme/type-wall";
import { InboxList } from "@/components/forme/inbox-list";
import { TypeBed } from "@/components/forme/type-bed";
import { MarbleShader } from "@/components/forme/marble-shader";
import { FlutedGlassShader } from "@/components/forme/fluted-glass-shader";
import { HalftoneShader } from "@/components/forme/halftone-shader";

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";

export const fixtures: Record<string, () => ReactNode> = {
  "horizon-shader": () => <HorizonShader />,
  "hold-button": () => <HoldButton onConfirm={() => toast("Held")}>Hold</HoldButton>,
  "radar-sweep": () => <RadarSweep />,
  "command-palette": () => <CommandPalette commands={[{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }]} />,
  "segmented-switch": () => <SegmentedSwitch label="Plan" options={["One", "Two"]} />,
  "signal-slider": () => <SignalSlider label="Level" defaultValue={40} />,
  "shimmer-text": () => <ShimmerText>Working</ShimmerText>,
  "glass-nav": () => <GlassNav brand="Halo" links={[{ label: "Home", href: "#", active: true }, { label: "Pricing", href: "#pricing" }]} actions={<a href="#start" data-primary>Start</a>} />,
  dock: () => <Dock items={[{ label: "Home", icon: <span>H</span>, href: "#", active: true }, { label: "Mail", icon: <span>M</span> }]} />,
  "animated-tabs": () => <AnimatedTabs tabs={[{ id: "a", label: "One", content: <p>First</p> }, { id: "b", label: "Two", content: <p>Second</p> }]} />,
  toast: () => <Toaster />,
  tooltip: () => (
    <Tooltip content="Tip">
      <button>Trigger</button>
    </Tooltip>
  ),
  "text-reveal": () => <TextReveal text="Words light up as you scroll." />,
  "number-ticker": () => <NumberTicker value={1234} format={{ style: "currency", currency: "USD" }} />,
  "otp-input": () => <OtpInput />,
  "copy-button": () => <CopyButton value="copied" />,
  accordion: () => <Accordion items={[{ id: "q", title: "Question", content: "Answer" }]} defaultOpen={["q"]} />,
  marquee: () => (
    <Marquee label="Logos">
      <span>Alpha</span>
      <span>Beta</span>
    </Marquee>
  ),
  "image-compare": () => <ImageCompare before={pixel} beforeAlt="Before" after={pixel} afterAlt="After" />,
  "mesh-gradient-shader": () => <MeshGradientShader />,
  "light-rays-shader": () => <LightRaysShader />,
  skeleton: () => (
    <SkeletonGroup>
      <Skeleton width="60%" />
    </SkeletonGroup>
  ),
  "word-rotator": () => <WordRotator words={["one", "two", "three"]} />,
  oscilloscope: () => <Oscilloscope />,
  "aurora-shader": () => <AuroraShader />,
  "dither-shader": () => <DitherShader />,
  "contours-shader": () => <ContoursShader />,
  "key-button": () => <KeyButton legend="esc">Key</KeyButton>,
  "slide-button": () => <SlideButton />,
  "like-button": () => <LikeButton count={3} />,
  "async-button": () => <AsyncButton onAction={() => Promise.resolve()}>Save</AsyncButton>,
  "undo-button": () => <UndoButton />,
  "ink-button": () => <InkButton>Ink</InkButton>,
  "speed-dial": () => <SpeedDial actions={[{ label: "One", icon: <b>1</b> }, { label: "Two", icon: <b>2</b> }]} />,
  "theme-toggle": () => <ThemeToggle />,
  "rocker-switch": () => <RockerSwitch label="Light" />,
  "knob": () => <Knob label="Gain" defaultValue={40} />,
  "ruler-picker": () => <RulerPicker label="Weight" min={40} max={90} defaultValue={60} unit="kg" />,
  "wheel-picker": () => <WheelPicker label="Size" columns={[{ label: "Size", options: ["S", "M", "L"], defaultIndex: 1 }]} />,
  "star-rating": () => <StarRating label="Rate" />,
  "mood-slider": () => <MoodSlider />,
  "tag-input": () => <TagInput label="Tags" defaultTags={["one"]} />,
  "password-input": () => <PasswordInput />,
  "number-stepper": () => <NumberStepper label="Guests" defaultValue={2} />,
  "date-range": () => <DateRange />,
  "swatch-fan": () => <SwatchFan label="Color" swatches={[{ name: "Red", color: "#f00000" }, { name: "Blue", color: "#0000f0" }]} />,
  "file-drop": () => <FileDrop />,
  "checklist": () => <Checklist label="List" items={["One", "Two"]} />,
  "payment-card": () => <PaymentCard />,
  "signature-pad": () => <SignaturePad />,
  "sortable-list": () => <SortableList label="Order" items={[{ id: "a", label: "One" }, { id: "b", label: "Two" }]} />,
  "folder-card": () => <FolderCard href="#" title="Folder" papers={[<img key="a" src={pixel} alt="" />]} />,
  "ticket": () => <Ticket title="Ticket" facts={[{ label: "Row", value: "F" }]} />,
  "card-stack": () => <CardStack label="Cards">{[<p key="a">One</p>, <p key="b">Two</p>]}</CardStack>,
  "holo-card": () => <HoloCard>Card</HoloCard>,
  "vinyl-player": () => <VinylPlayer title="Song" artist="Artist" />,
  "book": () => <Book title="Book"><p>Page</p></Book>,
  "envelope": () => <Envelope><p>Letter</p></Envelope>,
  "photo-fan": () => <PhotoFan photos={[{ src: pixel, alt: "One" }]} />,
  "cover-flow": () => <CoverFlow label="Covers" items={[{ id: "a", title: "One", cover: <b>1</b> }, { id: "b", title: "Two", cover: <b>2</b> }]} />,
  "loupe": () => <Loupe src={pixel} alt="Pixel" />,
  "toc-rail": () => <TocRail items={[{ id: "a", label: "One" }, { id: "b", label: "Two", level: 2 }]} />,
  "notebook-tabs": () => <NotebookTabs tabs={[{ id: "a", label: "One", content: <p>First</p> }, { id: "b", label: "Two", content: <p>Second</p> }]} />,
  "confetti": () => <Confetti><button>Throw</button></Confetti>,
  "reaction-bar": () => <ReactionBar reactions={[{ icon: "love", name: "Love", count: 2 }, { icon: "🔥", name: "Fire", count: 2 }]} />,
  "live-island": () => <LiveIsland view="a">Status</LiveIsland>,
  "bottom-sheet": () => <BottomSheet open={false} onClose={() => {}} title="Sheet">Content</BottomSheet>,
  "split-flap": () => <SplitFlap text="Oslo" />,
  "highlight-text": () => <HighlightText>Marked</HighlightText>,
  "proximity-type": () => <ProximityType text="Come closer" />,
  "countdown": () => <Countdown to="2099-01-01T00:00:00" />,
  "fridge-magnets": () => <FridgeMagnets text="play" />,
  "activity-grid": () => <ActivityGrid days={[{ date: "2026-03-14", count: 2 }, { date: "2026-03-15", count: 5 }]} />,
  "gauge": () => <Gauge label="Pressure" value={40} redFrom={80} />,
  "spark-chart": () => <SparkChart label="Price" points={[{ label: "Jan", value: 1 }, { label: "Feb", value: 3 }]} />,
  "cradle-loader": () => <CradleLoader />,
  "pour-loader": () => <PourLoader value={40} />,
  "avatar-stack": () => <AvatarStack label="Editing now" people={[{ name: "Priya Nair", here: true }, { name: "Luca Ferri", image: pixel }]} />,
  "bar-chart": () => <BarChart label="Loaves sold" data={[{ label: "Fri", value: 379 }, { label: "Sat", value: 451 }]} target={{ value: 240, label: "break even" }} />,
  "chat-thread": () => <ChatThread label="Chat with Teo" me="You" messages={[{ id: "1", from: "You", text: "Any news on the ladder?", status: "failed" }, { id: "2", from: "Teo", text: "Which ladder" }]} typing="Teo" onSend={() => {}} />,
  "combobox": () => <Combobox label="City" options={["Lisbon", "Osaka"]} />,
  "context-menu": () => <ContextMenu label="Photo options" items={[{ label: "Favourite" }, { kind: "line" }, { label: "Remove", destructive: true }]}><button>Photo</button></ContextMenu>,
  "data-table": () => <DataTable label="Boats" rowKey={(row) => row.name} columns={[{ key: "name", label: "Name" }, { key: "length", label: "Length", align: "end" }]} rows={[{ name: "Petrel", length: 9 }, { name: "Skua", length: 12 }]} actions={[{ label: "Launch", onClick: () => {} }]} />,
  "donut-chart": () => <DonutChart label="Spent in March" parts={[{ label: "Rent", value: 1180 }, { label: "Groceries", value: 486 }]} />,
  "dropdown-menu": () => <DropdownMenu label="Options" trigger={<button>Options</button>} items={[{ label: "Rename" }, { kind: "line" }, { label: "Delete", destructive: true }]} />,
  "modal-dialog": () => <ModalDialog trigger={<button>Delete</button>} title="Delete this?" destructive />,
  "order-tracker": () => <OrderTracker title="Stool" expected="Today, 2 to 4 pm" current={1} steps={[{ label: "Ordered", at: "Mon" }, { label: "On the van", at: "Wed" }, { label: "Delivered" }]} history={[{ at: "Mon", text: "Order placed" }]} />,
  "pagination": () => <Pagination pages={32} defaultPage={6} />,
  "plan-card": () => <PlanCard plans={[{ name: "Solo", monthly: 12, yearly: 120, features: { Projects: 3 } }, { name: "Studio", monthly: 24, yearly: 240, features: { Projects: 40 } }]} />,
  "popover": () => <Popover label="Share" trigger={<button>Share</button>}><p>Anyone with the link can view.</p></Popover>,
  "product-card": () => <ProductCard name="Camp mug" price="$18" picture={<img src={pixel} alt="" />} colors={[{ name: "Tomato", color: "#d8432a", soldOut: ["L"] }, { name: "Pine", color: "#1f5a48" }]} sizes={[{ label: "M", name: "350 ml" }, { label: "L", name: "500 ml" }]} />,
  "prompt-box": () => <PromptBox suggestions={[{ label: "Say no", text: "Say no to [who]" }]} modes={[{ value: "quick" }, { value: "careful" }]} onSend={() => {}} />,
  "radio-cards": () => <RadioCards label="Delivery" options={[{ value: "a", title: "Post", meta: "€3" }, { value: "b", title: "Courier", meta: "€6" }]} defaultValue="a" />,
  "range-slider": () => <RangeSlider label="Price" data={[20, 35, 40, 60]} min={0} max={100} />,
  "select-menu": () => <SelectMenu label="Size" options={[{ value: "s", label: "Small" }, { value: "l", label: "Large" }]} defaultValue="s" />,
  "side-panel": () => <SidePanel contained open onClose={() => {}} title="Cargo bike"><p>Brakes work, eventually.</p></SidePanel>,
  "text-field": () => <TextField label="Email" type="email" hint="For the receipt" limit={60} />,
  "time-slots": () => <TimeSlots label="Visit" zone="Lisbon time" days={[{ date: "2027-03-09", slots: [{ time: "09:00" }, { time: "14:15", taken: true }] }]} />,
  "usage-meter": () => <UsageMeter label="Storage" limit={200} perDay={1.6} format={(v) => `${v} GB`} parts={[{ label: "Photos", value: 88 }, { label: "Videos", value: 61 }]} />,
  "voice-note": () => <VoiceNote label="Voice note from Rosa" src="/note.m4a" peaks={[0.2, 0.8, 0.5, 0.9, 0.1]} duration={8} words={[{ text: "Hello", at: 0 }]} unplayed />,
  "type-wall": () => <TypeWall text="hi" />,
  "inbox-list": () => <InboxList items={[{ id: "1", who: "Ines Carvalho", what: "Is 400 chairs a typo?", when: "8:47", group: "Today", unread: true }]} onClear={() => {}} />,
  "type-bed": () => <TypeBed src={pixel} label="Pixel" />,
  "marble-shader": () => <MarbleShader />,
  "fluted-glass-shader": () => <FlutedGlassShader />,
  "halftone-shader": () => <HalftoneShader />,
};

export function Smoke() {
  return (
    <main style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 8, background: "#000", color: "#eee" }}>
      {Object.entries(fixtures).map(([slug, render]) => (
        <section key={slug} data-slug={slug} style={{ position: "relative", width: 300, height: 200, overflow: "hidden" }}>
          {render()}
        </section>
      ))}
    </main>
  );
}
