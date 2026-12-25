export const categories = [
  "All components",
  "Buttons",
  "Inputs",
  "Cards",
  "Media",
  "Navigation",
  "Feedback",
  "Text",
  "Data",
  "Loaders",
  "Shaders",
] as const;
export type Category = (typeof categories)[number];

/** Each trait is enforced against the component's source by scripts/traits.test.mjs. */
export const traitInfo = {
  "reduced-motion": {
    label: "Reduced motion",
    check: "Source handles prefers-reduced-motion",
  },
  keyboard: {
    label: "Keyboard",
    check: "Interaction runs through a native button or key handlers",
  },
  "offscreen-pause": {
    label: "Pauses offscreen",
    check: "Stops rendering via IntersectionObserver and visibilitychange",
  },
  "pause-control": {
    label: "Pause control",
    check: "Ships a visible pause toggle",
  },
  "webgl-fallback": {
    label: "WebGL fallback",
    check: "Recovers from context loss and shows a static fallback",
  },
  "zero-deps": {
    label: "Zero deps",
    check: "Imports nothing beyond React and its own files",
  },
} as const;
export type Trait = keyof typeof traitInfo;

export const inks = ["paper", "metal", "coal", "ultramarine", "vermilion", "maize", "spruce", "blush", "sky", "plum"] as const;
export type Ink = (typeof inks)[number];

export interface CatalogItem {
  slug: string;
  name: string;
  category: Exclude<Category, "All components">;
  description: string;
  usage: string;
  props: string;
  traits: Trait[];
  /** Playground controls: default color, whether speed applies, default button label. */
  color?: string;
  speed?: boolean;
  text?: string;
  /** The color block its preview sits on. Pieces that fill their box have none. */
  ink?: Ink;
  /** Previews that need more room take two columns or two rows of the wall. */
  span?: "wide" | "tall" | "full";
}

const shader: Trait[] = ["reduced-motion", "offscreen-pause", "webgl-fallback", "zero-deps"];
const button: Trait[] = ["reduced-motion", "keyboard", "zero-deps"];
const canvas: Trait[] = ["reduced-motion", "keyboard", "offscreen-pause", "pause-control", "zero-deps"];
const shaderProps =
  "color is a six-digit hex value; speed is clamped to 0–3. Changing either updates a uniform without recompiling. Pauses offscreen and in hidden tabs, renders a still frame for reduced motion, and falls back to a static gradient without WebGL.";

export const catalog: CatalogItem[] = [
  {
    slug: "key-button",
    name: "Key button",
    category: "Buttons",
    description: "A keyboard keycap that travels when you press it.",
    usage:
      "<KeyButton legend=\"⏎\" color=\"#e9492b\" ink=\"#fff\" onClick={send}>\n  Enter\n</KeyButton>",
    props:
      "Accepts native button props. color sets the cap, and the sides and edge are mixed from it; ink sets the text. legend is the small mark in the corner. Set aria-pressed to true to hold the key down.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    text: "Enter",
    ink: "maize",
    span: "wide",
  },
  {
    slug: "slide-button",
    name: "Slide to confirm",
    category: "Buttons",
    description: "Drag the handle across to say yes. Hard to do by accident.",
    usage:
      '<SlideButton label="Slide to pay" doneLabel="Paid" onConfirm={pay} />',
    props:
      "onConfirm fires once, when the handle reaches the end. Let go early and it springs back. The handle is a slider, so the arrow keys and End work too. To run it again, change its key. Set --forme-slide-fill for the color underneath.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "blush",
    span: "wide",
  },
  {
    slug: "hold-button",
    name: "Hold to confirm",
    category: "Buttons",
    description: "A charging bar for actions that deserve a deliberate press.",
    usage:
      '<HoldButton onConfirm={() => deleteProject()} duration={1200}>\n  Hold to deploy\n</HoldButton>',
    props:
      "onConfirm fires once the hold completes; duration is in milliseconds. Works with a pointer or by holding Space or Enter. Releasing drains the charge. Announces the confirmation to screen readers and describes the hold gesture. Progress still displays under reduced motion because it carries information.",
    traits: button,
    text: "Hold to deploy",
    ink: "coal",
  },
  {
    slug: "like-button",
    name: "Like button",
    category: "Buttons",
    description: "A heart that pops, throws a few sparks, and rolls its count.",
    usage:
      "<LikeButton count={2418} onChange={(liked) => save(liked)} />",
    props:
      "count is the total without this visitor's like. Controlled through liked, or uncontrolled through defaultLiked. A toggle button that announces the new count. Inherits your text color; --forme-like-color sets the heart.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
  },
  {
    slug: "async-button",
    name: "Async button",
    category: "Buttons",
    description: "Follows a promise from working to done without changing size.",
    usage:
      "<AsyncButton onAction={() => save(draft)} pendingLabel=\"Saving\" doneLabel=\"Saved\">\n  Save changes\n</AsyncButton>",
    props:
      "onAction returns a promise. The label moves to pendingLabel, then doneLabel, or to failedLabel if the promise rejects, which can be pressed to retry. Ignores clicks while working. The widest label sets the width. resetAfter is in milliseconds.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    text: "Save changes",
    ink: "sky",
  },
  {
    slug: "undo-button",
    name: "Delete with undo",
    category: "Buttons",
    description: "Gives people a few seconds to change their mind before anything is lost.",
    usage:
      "<UndoButton seconds={5} onCommit={() => deleteFile(id)} />",
    props:
      "onCommit fires only after the ring runs out. Pressing again before then cancels and calls onUndo. If the button is removed while counting, nothing is deleted. The ring keeps moving under reduced motion, because it shows the time left.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
  },
  {
    slug: "ink-button",
    name: "Ink button",
    category: "Buttons",
    description: "Color floods in from the edge you enter and drains out where you leave.",
    usage:
      "<InkButton onClick={start}>Start a project</InkButton>",
    props:
      "Accepts native button props. The outline and label use your text color. Set --forme-ink-fill for the ink and --forme-ink-over for the label on top of it. Keyboard focus fills it from the center.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    text: "Start a project",
    ink: "maize",
  },
  {
    slug: "speed-dial",
    name: "Speed dial",
    category: "Buttons",
    description: "One round button that fans its actions out along an arc.",
    usage:
      "<SpeedDial label=\"Create\" actions={[\n  { label: \"Photo\", icon: <PhotoIcon />, onSelect: addPhoto },\n  { label: \"Note\", icon: <NoteIcon />, onSelect: addNote },\n]} />",
    props:
      "actions take label, icon, and onSelect; three to five fit best. radius sets how far they travel. Uses aria-expanded, and closed actions are inert, so Tab skips them. Escape, choosing an action, or moving focus away closes it.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "sky",
  },
  {
    slug: "copy-button",
    name: "Copy button",
    category: "Buttons",
    description: "Copies with one click; the icon morphs into a check.",
    usage: '<CopyButton value="npm install forme" />',
    props:
      "value is required; label sets the accessible name. Announces Copied, or Copy failed when the clipboard is blocked. Inherits your text color.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "spruce",
    span: "wide",
  },
  {
    slug: "knob",
    name: "Knob",
    category: "Inputs",
    description: "A machined dial with ticks that light up as you turn it.",
    usage:
      "<Knob label=\"Gain\" min={0} max={100} defaultValue={64} format={(v) => `${v}%`} />",
    props:
      "label is required. min, max, step, value, defaultValue, onChange, format, color, and ticks are optional. Turn it around its center with a pointer or finger; it never jumps at the ends. Arrow keys, Page Up, Page Down, Home, and End work with focus.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#ff6a3d",
    ink: "metal",
  },
  {
    slug: "mood-slider",
    name: "Mood slider",
    category: "Inputs",
    description: "A character that wilts into a puddle or blooms into a flower as you drag.",
    usage:
      '<MoodSlider label="How was your visit?" onChange={setMood} />',
    props:
      "onChange receives 0 to 100. words sets the names along the way; screen readers hear the current one. A native range input underneath. Set --forme-mood-low and --forme-mood-high for the two ends of the color.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "sky",
  },
  {
    slug: "theme-toggle",
    name: "Sky toggle",
    category: "Inputs",
    description: "The sun crosses, becomes a cratered moon, and the stars come out.",
    usage:
      '<ThemeToggle dark={theme === "dark"} onChange={(dark) => setTheme(dark ? "dark" : "light")} />',
    props:
      "Controlled through dark, or uncontrolled through defaultDark. A native button with the switch role. Set --forme-sky-size to scale the whole thing.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "blush",
  },
  {
    slug: "date-range",
    name: "Date range",
    category: "Inputs",
    description: "A calendar where the stay fills in as you move toward the last day.",
    usage:
      "<DateRange onChange={({ start, end }) => setStay(start, end)} />",
    props:
      "Pick a first and last day in either order. weekStartsOn is 0 for Sunday or 1 for Monday, and locale changes the month and day names. Arrow keys move between days and across months, with every day named in full for screen readers. Set --forme-dates-color to recolor.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "ultramarine",
    span: "tall",
  },
  {
    slug: "swatch-fan",
    name: "Swatch fan",
    category: "Inputs",
    description: "A paint deck fanned in your hand. Pick a card and it slides up.",
    usage:
      "<SwatchFan label=\"Wall color\" swatches={[\n  { name: \"Clay\", color: \"#c4623f\" },\n  { name: \"Moss\", color: \"#5d7048\" },\n]} onChange={(s) => setColor(s.color)} />",
    props:
      "swatches take name and color; five to nine look best. Real radio inputs, so arrow keys move through the deck. defaultValue is the name of the first choice.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
  },
  {
    slug: "rocker-switch",
    name: "Rocker switch",
    category: "Inputs",
    description: "A wall switch that rocks between on and off, with a pilot light.",
    usage:
      '<RockerSwitch label="Studio lights" defaultChecked onChange={setLights} />',
    props:
      "label is required and names the switch for screen readers. Controlled through checked, or uncontrolled through defaultChecked. Set --forme-rocker-light for the pilot light.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "spruce",
  },
  {
    slug: "wheel-picker",
    name: "Wheel picker",
    category: "Inputs",
    description: "Drums that spin and settle on a value, one or several side by side.",
    usage:
      "<WheelPicker label=\"Alarm\" columns={[\n  { label: \"Hour\", options: hours, defaultIndex: 6 },\n  { label: \"Minute\", options: minutes, defaultIndex: 30 },\n]} onChange={([hour, minute]) => setAlarm(hour, minute)} />",
    props:
      "columns take label, options, and defaultIndex. onChange receives the chosen text from every column. Built on native scrolling with snap points. Each drum is a spinbutton: arrows move one, Page keys move five.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "vermilion",
  },
  {
    slug: "ruler-picker",
    name: "Ruler picker",
    category: "Inputs",
    description: "A measuring tape you slide past a fixed needle.",
    usage:
      '<RulerPicker label="Weight" min={40} max={120} step={0.5} unit="kg" defaultValue={68} />',
    props:
      "label is required. step can be a fraction, and major sets how often a number is printed. Scrolls natively on touch and drags with a mouse. Arrow keys move one step, Page Up and Page Down move one numbered mark.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "maize",
  },
  {
    slug: "file-drop",
    name: "File drop",
    category: "Inputs",
    description: "A folder that opens when files come near and keeps them.",
    usage:
      '<FileDrop accept="image/*" onFiles={(files) => upload(files)} />',
    props:
      "onFiles receives an array of File objects from a drop or the file dialog. accept filters the dialog only, so check dropped files yourself. A native file input covers the area, so clicking and keyboard use work. It doesn't upload anything by itself.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
  },
  {
    slug: "payment-card",
    name: "Payment card",
    category: "Inputs",
    description: "Card fields under a live card that flips for the security code.",
    usage:
      "<PaymentCard onChange={(card) => setCard(card)} />",
    props:
      "Formats as you type, recognizes Visa, Mastercard, and Amex, and flags a mistyped number. Uses the standard autocomplete names, so browsers can fill it. This is the interface only: to take real payments, use your payment provider's hosted fields so card numbers never touch your server.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "sky",
    span: "tall",
  },
  {
    slug: "number-stepper",
    name: "Number stepper",
    category: "Inputs",
    description: "Plus and minus around digits that roll like an odometer.",
    usage:
      '<NumberStepper label="Guests" min={1} max={12} defaultValue={2} onChange={setGuests} />',
    props:
      "label is required and names both buttons. Controlled through value or uncontrolled through defaultValue. Up and Down arrows work on either button. The new number is announced.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "plum",
  },
  {
    slug: "signature-pad",
    name: "Signature pad",
    category: "Inputs",
    description: "Sign in ink that thins as you speed up.",
    usage:
      '<SignaturePad label="Sign here" onChange={(signature) => setSignature(signature)} />',
    props:
      "Works with a finger, pen, or mouse. onChange receives a PNG data URL after each stroke, the text if the person types instead, or null when cleared. Type instead is always offered, so nobody needs a pointer. color sets the ink.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#1b2f9b",
    ink: "metal",
  },
  {
    slug: "checklist",
    name: "Checklist",
    category: "Inputs",
    description: "Done items get a proper pen stroke through them.",
    usage:
      '<Checklist label="Before launch" items={["Write the copy", "Test on a phone"]} />',
    props:
      "items is a list of unique strings and defaultDone holds the ones already ticked. onChange receives every finished item. Native checkboxes in a labelled group. Set --forme-checklist-pen for the ink.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
  },
  {
    slug: "sortable-list",
    name: "Sortable list",
    category: "Inputs",
    description: "Pick a row up and the others step aside.",
    usage:
      "<SortableList label=\"Playlist\" items={[\n  { id: \"a\", label: \"First song\" },\n  { id: \"b\", label: \"Second song\" },\n]} onChange={(ids) => save(ids)} />",
    props:
      "items take id, label, and optional content for a richer row. onChange receives the ids in their new order. Drag by the handle, or focus it and press Up or Down; each move is announced. Made for rows of equal height.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "spruce",
  },
  {
    slug: "star-rating",
    name: "Star rating",
    category: "Inputs",
    description: "Five stars that fill in a wave, with a word for each score.",
    usage:
      '<StarRating label="Rate your stay" onChange={setRating} />',
    props:
      "Real radio inputs, so arrow keys and forms work. names sets the word shown for each score, and count changes how many stars there are. Set --forme-stars-color to recolor.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "plum",
  },
  {
    slug: "tag-input",
    name: "Tag input",
    category: "Inputs",
    description: "Type, press Enter, get a tag. Paste a list and get them all.",
    usage:
      '<TagInput label="Skills" defaultTags={["Rust", "Figma"]} onChange={setTags} />',
    props:
      "Enter or a comma adds a tag, and pasting a comma-separated list adds several. Backspace in the empty field removes the last one. Repeats are refused with a nudge on the tag that's already there. max limits how many. Changes are announced.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "blush",
  },
  {
    slug: "password-input",
    name: "Password input",
    category: "Inputs",
    description: "An eye that opens to peek and a bar that fills as the password gets better.",
    usage:
      '<PasswordInput label="New password" name="password" />',
    props:
      "Accepts native input props. The strength shown is a rough guide from length and variety, so check passwords on your server as well. passwordScore is exported if you want the number. The eye is a toggle button with a stable name.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "metal",
  },
  {
    slug: "command-palette",
    name: "Command palette",
    category: "Inputs",
    description: "A searchable command list with arrow keys, Enter, and live filtering.",
    usage:
      '<CommandPalette commands={[\n  { id: "new", label: "New project", group: "Create", shortcut: "N", onSelect: createProject },\n]} />',
    props:
      "commands is a list of { id, label, group?, shortcut?, onSelect? }. Uses combobox and listbox roles with an active descendant. Arrow keys move, Enter runs, and the result is announced. Render it inside your own dialog if you want it modal.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "vermilion",
    span: "wide",
  },
  {
    slug: "segmented-switch",
    name: "Segmented switch",
    category: "Inputs",
    description: "Native radios behind a thumb that springs between options.",
    usage: '<SegmentedSwitch label="Billing" options={["Monthly", "Yearly"]} onChange={setPlan} />',
    props:
      "options and label are required. Works controlled through value or uncontrolled through defaultValue. Built on real radio inputs, so arrow keys and forms work by default.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "ultramarine",
  },
  {
    slug: "signal-slider",
    name: "Signal slider",
    category: "Inputs",
    description: "A native range input with a lit track and a live readout.",
    usage: '<SignalSlider label="Volume" defaultValue={60} format={(v) => `${v}%`} />',
    props:
      "label is required. min, max, step, value, defaultValue, onChange, format, and color are optional. format also sets aria-valuetext, so screen readers hear the same value.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    color: "#8ab4ff",
    ink: "coal",
  },
  {
    slug: "otp-input",
    name: "OTP input",
    category: "Inputs",
    description: "A one-time code field with separate cells and working paste and autofill.",
    usage: "<OtpInput length={6} onComplete={(code) => verify(code)} />",
    props:
      "One real input sits over the cells, so paste, one-time-code autofill from SMS, and screen readers work without special handling. length, label, numeric, and onComplete are optional. Inherits your text color.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "maize",
  },
  {
    slug: "ticket",
    name: "Ticket",
    category: "Cards",
    description: "An admission ticket with a perforated stub you can tear off.",
    usage:
      "<Ticket title=\"Night Garden\" detail=\"Doors open at 19:00\"\n  facts={[{ label: \"Row\", value: \"F\" }, { label: \"Seat\", value: \"12\" }]}\n  onTear={checkIn} />",
    props:
      "title is required; detail, facts, and stub are optional. Pull the stub sideways, or press it, and onTear fires once. color and ink set the paper and print. The stub is a button named for what it does.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#e9492b",
    ink: "blush",
    span: "wide",
  },
  {
    slug: "holo-card",
    name: "Holo card",
    category: "Cards",
    description: "A trading card with foil that slides under the light.",
    usage:
      "<HoloCard>\n  <img src=\"/card.jpg\" alt=\"Moon hare\" />\n</HoloCard>",
    props:
      "Accepts native div props and any children. Tilts toward a pointer or finger, and settles when you leave. Set --forme-holo-foil from 0 to 1 for more or less shine. Reduced motion keeps the foil but not the tilt.",
    traits: ["reduced-motion","zero-deps"],
    ink: "coal",
  },
  {
    slug: "envelope",
    name: "Envelope",
    category: "Cards",
    description: "Crack the wax, the flap swings back, and the letter slides out and comes to you.",
    usage:
      "<Envelope onOpen={() => track(\"opened\")}>\n  <p>You're invited.</p>\n</Envelope>",
    props:
      "children are the letter, and stay hidden from assistive technology until opened. A button with aria-expanded opens and closes it, Escape closes it, and a click partway turns the animation round. Set --forme-envelope, --forme-envelope-lining, and --forme-envelope-wax for the paper, lining, and seal.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "sky",
    span: "tall",
  },
  {
    slug: "vinyl-player",
    name: "Vinyl player",
    category: "Cards",
    description: "A record that slides from its sleeve and spins while it plays.",
    usage:
      '<VinylPlayer title="Low Tide" artist="The Harbour" cover="/cover.jpg" src="/low-tide.mp3" />',
    props:
      "title and artist are required. cover is an image; without one, the sleeve is printed with the title in color. Give it src and it plays the file; leave it out and only the record moves. onToggle reports playing and stopped.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#e9492b",
    ink: "maize",
    span: "wide",
  },
  {
    slug: "folder-card",
    name: "Folder card",
    category: "Cards",
    description: "A project folder whose papers slide out when you reach for it.",
    usage:
      "<FolderCard href=\"/work/atlas\" title=\"Atlas\" detail=\"12 files\" color=\"#e9b949\"\n  papers={[<img src=\"/one.jpg\" alt=\"\" />, <img src=\"/two.jpg\" alt=\"\" />]} />",
    props:
      "A real link, so it takes href and other anchor props. papers holds up to three images or elements. color sets the card stock and the rest is mixed from it. Opens on hover and keyboard focus.",
    traits: ["reduced-motion","zero-deps"],
    color: "#e9b949",
    ink: "ultramarine",
    span: "wide",
  },
  {
    slug: "book",
    name: "Book",
    category: "Cards",
    description: "A hardback that opens on its spine to show the first page.",
    usage:
      "<Book title=\"Field Notes\" author=\"Ida Moreau\" color=\"#17493b\">\n  <p>The first page goes here.</p>\n</Book>",
    props:
      "title is required. children are printed on the first page. cover replaces the cloth with your own image or element. Click, Enter, or Space opens it, with aria-expanded. The page is inert while the book is closed.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#17493b",
    ink: "blush",
  },
  {
    slug: "card-stack",
    name: "Card stack",
    category: "Cards",
    description: "A deck you flick through. The top card swings round to the back.",
    usage:
      "<CardStack label=\"Reviews\">\n  {reviews.map((r) => <Review key={r.id} {...r} />)}\n</CardStack>",
    props:
      "children are the cards, two or more. Drag or flick one either way, or use the Next card button, which works from the keyboard. Only the top card can be reached with Tab. onChange receives the new index.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "spruce",
    span: "wide",
  },
  {
    slug: "cover-flow",
    name: "Cover flow",
    category: "Media",
    description: "Covers that turn to face you as they reach the middle.",
    usage:
      "<CoverFlow label=\"Albums\" items={[\n  { id: \"tide\", title: \"Low Tide\", cover: <img src=\"/tide.jpg\" alt=\"\" /> },\n]} />",
    props:
      "items take id, title, and cover. Native scrolling with snap points, so swipes and trackpads feel right. Left and Right arrows move one cover, and the current title is announced. size sets the cover width in pixels. Reduced motion lays them flat.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
    span: "wide",
  },
  {
    slug: "photo-fan",
    name: "Photo fan",
    category: "Media",
    description: "A pile of prints that spreads across the table.",
    usage:
      "<PhotoFan photos={[\n  { src: \"/lake.jpg\", alt: \"A lake at dawn\", caption: \"Day one\" },\n  { src: \"/hut.jpg\", alt: \"A wooden hut\", caption: \"Day two\" },\n]} />",
    props:
      "photos take src, alt, and an optional caption; three to five work best. Spreads on hover and keyboard focus, and a press keeps it open, which is how it works on touch.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "spruce",
    span: "wide",
  },
  {
    slug: "loupe",
    name: "Loupe",
    category: "Media",
    description: "A magnifying glass for looking closely at an image.",
    usage:
      '<Loupe src="/map.jpg" alt="An old map of the harbour" zoom={2.6} />',
    props:
      "src and alt are required. zoom sets the magnification and size the width of the glass. Use an image at least zoom times larger than its box, or the glass will show its pixels. Arrow keys move the glass.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "metal",
    span: "wide",
  },
  {
    slug: "image-compare",
    name: "Image compare",
    category: "Media",
    description: "Before and after, split by a handle you can drag or key.",
    usage:
      '<ImageCompare\n  before="/edit-before.jpg" beforeAlt="Original photo"\n  after="/edit-after.jpg" afterAlt="Color graded photo"\n/>',
    props:
      "before, after, and their alt texts are required; labels and the starting split are optional. The control is a real range input across the whole image, so dragging works anywhere and arrow keys work with focus.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "coal",
    span: "wide",
  },
  {
    slug: "marquee",
    name: "Marquee",
    category: "Media",
    description: "An endless strip for logos or quotes, with soft faded edges.",
    usage: '<Marquee label="Customers" duration={40}>\n  {logos}\n</Marquee>',
    props:
      "Wraps any children and repeats them seamlessly; the copy is hidden from assistive technology. duration, reverse, and pauseOnHover are optional, and it also pauses on focus. Reduced motion stops it and makes the strip scroll by hand. Set --forme-marquee-gap for spacing.",
    traits: ["reduced-motion", "zero-deps"],
    ink: "vermilion",
    span: "full",
  },
  {
    slug: "notebook-tabs",
    name: "Notebook tabs",
    category: "Navigation",
    description: "Colored dividers. The one you pick comes forward with its sheet.",
    usage:
      "<NotebookTabs tabs={[\n  { id: \"notes\", label: \"Notes\", content: <Notes /> },\n  { id: \"ideas\", label: \"Ideas\", content: <Ideas /> },\n]} />",
    props:
      "tabs take id, label, content, and an optional color. Follows the WAI-ARIA tabs pattern, with arrow keys, Home, and End. Three to five short labels fit on a phone.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "metal",
    span: "wide",
  },
  {
    slug: "dock",
    name: "Dock",
    category: "Navigation",
    description: "Icons that swell toward your pointer, like a desktop dock.",
    usage:
      '<Dock items={[\n  { label: "Home", icon: <HomeIcon />, href: "/", active: true },\n  { label: "Search", icon: <SearchIcon />, onClick: openSearch },\n]} />',
    props:
      "items take label, icon, and either href or onClick; active marks the current one. Renders a nav landmark with real links and buttons, and labels appear on hover and keyboard focus. Magnification runs only for a mouse and switches off for reduced motion. The bar grows upward into reserved space as icons swell, and the swell shrinks to fit narrow containers, so it never overflows or shifts the page. Inherits your text color.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "sky",
  },
  {
    slug: "toc-rail",
    name: "Outline rail",
    category: "Navigation",
    description: "A page outline drawn as lines. Reach for it and the names appear.",
    usage:
      "<TocRail items={[\n  { id: \"intro\", label: \"Introduction\" },\n  { id: \"setup\", label: \"Setup\", level: 2 },\n]} />",
    props:
      "items match the ids of sections on your page; level 2 is shorter. Follows the scroll by itself, or set active to control it. Real links in a nav landmark with aria-current. Names always show on touch screens, where there is no hover.",
    traits: ["reduced-motion","zero-deps"],
    ink: "paper",
  },
  {
    slug: "glass-nav",
    name: "Glass nav",
    category: "Navigation",
    description: "A floating glass bar that refracts the page behind it at its rim.",
    usage:
      '<GlassNav\n  brand={<a href="/">Halo Studio</a>}\n  links={[\n    { label: "Process", href: "/process", active: true },\n    { label: "Pricing", href: "/pricing" },\n  ]}\n  actions={<a href="/start" data-primary>Start a project</a>}\n/>',
    props:
      "brand and links are required; actions holds buttons or links for the right, and data-primary makes one a light pill. Frosted glass everywhere, and on Chromium a displacement filter bends the backdrop at the rim like a lens; liquid={false} turns that off. Below 680px of its own width the links fold into a menu button with aria-expanded, which Escape closes. A nav landmark with real links, and aria-current on the active one.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    span: "wide",
  },
  {
    slug: "animated-tabs",
    name: "Animated tabs",
    category: "Navigation",
    description: "A pill that glides to the active tab, with full keyboard support.",
    usage:
      '<AnimatedTabs tabs={[\n  { id: "overview", label: "Overview", content: <Overview /> },\n  { id: "pricing", label: "Pricing", content: <Pricing /> },\n]} />',
    props:
      "tabs take id, label, and optional content; omit content to use them as a filter bar. Follows the WAI-ARIA tabs pattern: roving focus, with arrow keys, Home, and End. defaultId and onChange are optional. Inherits your text color.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "plum",
  },
  {
    slug: "accordion",
    name: "Accordion",
    category: "Navigation",
    description: "Disclosure rows that open with a smooth height change.",
    usage:
      '<Accordion items={[\n  { id: "refunds", title: "Can I get a refund?", content: "Yes, within 30 days." },\n]} />',
    props:
      "items take id, title, and content; multiple allows several open at once and defaultOpen sets the start. Real buttons with aria-expanded and labelled regions. Closed panels are inert, so focus skips them. Inherits your text color.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "blush",
  },
  {
    slug: "live-island",
    name: "Live island",
    category: "Feedback",
    description: "A pill that reshapes itself around whatever it has to say.",
    usage:
      "<LiveIsland view={status}>\n  {status === \"calling\" ? <Call /> : <Timer />}\n</LiveIsland>",
    props:
      "view names the current content, and changing it triggers the morph. The pill measures its children, so any size works. Its contents are announced politely. Reduced motion swaps the content in place.",
    traits: ["reduced-motion","zero-deps"],
    ink: "maize",
  },
  {
    slug: "confetti",
    name: "Confetti",
    category: "Feedback",
    description: "Paper that bursts, flutters, and falls. Wrap a button or call it from code.",
    usage:
      "<Confetti>\n  <button>Finish setup</button>\n</Confetti>\n\n// Or from anywhere:\nthrowConfetti({ x: 400, y: 300 });",
    props:
      "Wrap any control and it bursts from there on click, or call throwConfetti with a point on the screen. count and colors are optional. Draws on one canvas that removes itself when the paper has landed. Reduced motion skips it, so never use it as the only sign of success.",
    traits: ["reduced-motion","zero-deps"],
    text: "Finish setup",
    ink: "ultramarine",
  },
  {
    slug: "reaction-bar",
    name: "Reaction bar",
    category: "Feedback",
    description: "Five little characters. Pick one and it jumps out and does its thing.",
    usage:
      "<ReactionBar reactions={[\n  { icon: \"love\", name: \"Love\", count: 24 },\n  { icon: \"laugh\", name: \"Laugh\", count: 8 },\n  { icon: \"🎉\", name: \"Party\", count: 2 },\n]} onToggle={(name, on) => react(name, on)} />",
    props:
      "reactions take icon, name, and a count without this visitor. icon is love, fire, laugh, wow, or grow, or any emoji or element of your own. Each is a toggle button named in words. defaultMine lists the ones already chosen. Set --forme-react-tray for the tray color.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "blush",
    span: "wide",
  },
  {
    slug: "bottom-sheet",
    name: "Bottom sheet",
    category: "Feedback",
    description: "Slides up from the edge and follows your finger back down.",
    usage:
      "<BottomSheet open={open} onClose={() => setOpen(false)} title=\"Share\">\n  <ShareOptions />\n</BottomSheet>",
    props:
      "open, onClose, and title are required. A native modal dialog, so focus stays inside and Escape closes it. Drag the top down, flick it, press outside, or use the close button. Tall content scrolls inside.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "plum",
  },
  {
    slug: "toast",
    name: "Toast",
    category: "Feedback",
    description: "Stacked notifications that fan out on hover and swipe away.",
    usage:
      '// Once, near the root:\n<Toaster />\n\n// Anywhere:\ntoast("Deployed to production", {\n  description: "Your site is live.",\n  tone: "success",\n  action: { label: "Open", onClick: openSite },\n});',
    props:
      "toast(title, { description, tone, action, duration }) returns an id; toast.dismiss(id) removes it. The stack holds five, announces politely, pauses its timers while hovered or focused, and dismisses on a rightward swipe. Reduced motion removes the transitions.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "spruce",
    span: "wide",
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    category: "Feedback",
    description: "A small label on hover or focus, wired up for screen readers.",
    usage: '<Tooltip content="Copy link">\n  <button>Share</button>\n</Tooltip>',
    props:
      "Wraps one element and links it to the bubble with aria-describedby. Opens after a short delay on hover and immediately on keyboard focus; Escape closes it. side is top or bottom.",
    traits: ["reduced-motion", "keyboard", "zero-deps"],
    ink: "maize",
  },
  {
    slug: "split-flap",
    name: "Split-flap board",
    category: "Text",
    description: "A departure board that clatters round to each new word.",
    usage:
      "<SplitFlap text={departures[i].city} length={10} />",
    props:
      "Change text and every flap turns through the letters in between, landing within about a second. length keeps the board the same width for every word. Prints A to Z, 0 to 9, and basic punctuation. Screen readers get the plain text. Set font-size to scale it.",
    traits: ["reduced-motion","zero-deps"],
    text: "Lisbon",
    ink: "metal",
    span: "wide",
  },
  {
    slug: "fridge-magnets",
    name: "Fridge magnets",
    category: "Text",
    description: "Plastic letters you can push around the page.",
    usage:
      "<div style={{ height: 320 }}>\n  <FridgeMagnets text=\"hello\" />\n</div>",
    props:
      "Letters stay inside the box, so give it a height. Drag with any pointer, or focus a letter and use the arrow keys. colors sets the plastic. Set font-size to scale the letters.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    text: "play",
    ink: "paper",
    span: "wide",
  },
  {
    slug: "highlight-text",
    name: "Marker highlight",
    category: "Text",
    description: "A felt marker pulled across a phrase as you scroll to it.",
    usage:
      "<p>\n  Good tools <HighlightText>get out of the way</HighlightText>.\n</p>",
    props:
      "Wraps any inline text and follows it across line breaks. color sets the ink and delay staggers several marks. Renders a real mark element. Reduced motion shows it already marked.",
    traits: ["reduced-motion","zero-deps"],
    color: "#ffd84a",
    ink: "paper",
  },
  {
    slug: "proximity-type",
    name: "Proximity type",
    category: "Text",
    description: "Letters that grow heavier as your pointer comes close.",
    usage:
      "<ProximityType as=\"h1\" text=\"Come closer\"\n  from={{ wght: 400 }} to={{ wght: 700 }} />",
    props:
      "Needs a variable font on the page. from and to name the font axes at rest and under the pointer, so match them to your font; other fonts stay still. radius sets the reach in pixels. Screen readers get the text once, whole.",
    traits: ["reduced-motion","zero-deps"],
    text: "Come closer",
    ink: "vermilion",
    span: "wide",
  },
  {
    slug: "countdown",
    name: "Countdown",
    category: "Text",
    description: "Time left until a date, on cards that turn over.",
    usage:
      '<Countdown to="2027-01-01T00:00:00" onDone={launch} />',
    props:
      "to takes a Date, a timestamp, or an ISO string. An ISO string without a time zone is read in the visitor's own. Shows doneLabel and calls onDone at zero. Renders dashes on the server, then starts in the browser, so nothing mismatches.",
    traits: ["reduced-motion","zero-deps"],
    ink: "ultramarine",
    span: "wide",
  },
  {
    slug: "word-rotator",
    name: "Word rotator",
    category: "Text",
    description: "Rotates words or whole phrases in a headline, letter by letter.",
    usage: '<h1>\n  Build <WordRotator words={["faster", "better", "together"]} />\n</h1>',
    props:
      "words is required; interval sets the time per phrase, and from and to add an optional color gradient. Phrases are real text, so long ones wrap between words instead of overflowing, the box keeps the size of the longest phrase so the layout never shifts, and longer phrases stagger faster so each one enters in about the same time. Cycles only while on screen. Screen readers hear every phrase once. Reduced motion shows the first one.",
    traits: ["reduced-motion", "zero-deps"],
    ink: "coal",
  },
  {
    slug: "number-ticker",
    name: "Number ticker",
    category: "Text",
    description: "Counts up when it scrolls into view, then eases between values.",
    usage: '<NumberTicker value={12480} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />',
    props:
      "value is required. format takes Intl.NumberFormat options and locale sets the locale, so currency, percent, and compact forms work. Screen readers hear only the final value. Reduced motion jumps straight to it.",
    traits: ["reduced-motion", "zero-deps"],
    ink: "sky",
  },
  {
    slug: "text-reveal",
    name: "Text reveal",
    category: "Text",
    description: "Words light up one by one as the paragraph scrolls past.",
    usage: '<TextReveal as="h2" text="We build tools for people who sweat the details." />',
    props:
      "text is required; as picks the element. Listens to scroll only while on screen. The text is real text the whole time, so it stays readable to assistive technology and search. Reduced motion shows it fully lit. Inherits your text color.",
    traits: ["reduced-motion", "zero-deps"],
    text: "We build tools for people who sweat the details, and it shows in every one of them.",
    ink: "plum",
  },
  {
    slug: "spark-chart",
    name: "Spark chart",
    category: "Data",
    description: "A line you can run your finger along, with the figure following.",
    usage:
      "<SparkChart label=\"Portfolio\" points={[{ label: \"Jan\", value: 120 }, { label: \"Feb\", value: 134 }]}\n  format={(v) => `$${v}`} />",
    props:
      "points take label and value, two or more. The change is measured from the first point, with an arrow as well as a color. Arrow keys step through the points and read each one out.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    ink: "paper",
    span: "wide",
  },
  {
    slug: "gauge",
    name: "Gauge",
    category: "Data",
    description: "An instrument dial whose needle overshoots and settles.",
    usage:
      '<Gauge label="Pressure" value={64} unit="psi" redFrom={80} />',
    props:
      "value and label are required. min, max, unit, redFrom, and major set up the dial. Uses the meter role with the value as text. Reduced motion moves the needle straight there.",
    traits: ["reduced-motion","zero-deps"],
    ink: "vermilion",
  },
  {
    slug: "activity-grid",
    name: "Activity grid",
    category: "Data",
    description: "A field of days where busier ones are drawn larger.",
    usage:
      '<ActivityGrid days={[{ date: "2026-03-14", count: 5 }]} unit="commits" />',
    props:
      "days is a list of { date, count } in order with no gaps, using ISO dates. Hover a day, or focus the grid and use the arrow keys, to read it out. Size carries the value, so it doesn't rely on color. Long ranges scroll sideways.",
    traits: ["reduced-motion","keyboard","zero-deps"],
    color: "#2e9a57",
    ink: "maize",
    span: "wide",
  },
  {
    slug: "radar-sweep",
    name: "Radar sweep",
    category: "Data",
    description: "A scope with a phosphor sweep. Contacts ping as the beam passes.",
    usage: '<RadarSweep color="#6ee7b7" speed={1} />',
    props:
      "color, speed, and label are optional. Click inside the scope to place a contact, or press Enter for a random one. Holds up to twelve contacts. Includes pause, stops offscreen and in hidden tabs, and freezes the beam for reduced motion.",
    traits: canvas,
    color: "#6ee7b7",
    speed: true,
  },
  {
    slug: "oscilloscope",
    name: "Oscilloscope",
    category: "Data",
    description: "A phosphor trace with persistence. Tune it by hand or keyboard.",
    usage: '<Oscilloscope color="#7dd3fc" speed={1} />',
    props:
      "color, speed, and label are optional. Pointer position sets frequency and amplitude; with focus, arrow keys do the same. A live readout shows both. Includes pause, stops offscreen and in hidden tabs, and freezes for reduced motion.",
    traits: canvas,
    color: "#7dd3fc",
    speed: true,
    span: "wide",
  },
  {
    slug: "pour-loader",
    name: "Pour loader",
    category: "Loaders",
    description: "A cup that fills as the work gets done.",
    usage:
      '<PourLoader value={64} label="Brewing your report" />',
    props:
      "value is 0 to 100; leave it out and the cup fills and empties until you're done. Uses the progressbar role. color sets the drink. Reduced motion stills the surface and steam but keeps the level.",
    traits: ["reduced-motion","zero-deps"],
    color: "#7a4326",
    ink: "sky",
  },
  {
    slug: "cradle-loader",
    name: "Newton's cradle",
    category: "Loaders",
    description: "Five steel balls trading places while you wait.",
    usage:
      '<CradleLoader size={120} label="Loading results" />',
    props:
      "size and label are optional. CSS only, exposed as a status with your label. The frame uses your text color. Reduced motion swaps the swing for a slow fade.",
    traits: ["reduced-motion","zero-deps"],
    ink: "maize",
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    category: "Loaders",
    description: "Shimmering placeholders that sketch the content on its way.",
    usage:
      '<SkeletonGroup label="Loading profile">\n  <Skeleton width={48} height={48} radius="50%" />\n  <Skeleton width="60%" />\n  <Skeleton width="90%" />\n</SkeletonGroup>',
    props:
      "Skeleton takes width, height, and radius. Wrap them in SkeletonGroup so screen readers hear one loading status. Draws from your text color. Reduced motion removes the sheen.",
    traits: ["reduced-motion", "zero-deps"],
    ink: "metal",
  },
  {
    slug: "shimmer-text",
    name: "Shimmer text",
    category: "Loaders",
    description: "Status text with a slow highlight passing through it.",
    usage: "<ShimmerText>Generating your report</ShimmerText>",
    props:
      "Renders children as a polite status. Set --forme-shimmer-base and --forme-shimmer-light to recolor. Reduced motion shows plain text.",
    traits: ["reduced-motion", "zero-deps"],
    text: "Generating your report",
    ink: "coal",
  },
  {
    slug: "type-bed",
    name: "Type bed",
    category: "Shaders",
    description: "Thousands of glazed blocks that rise into your picture and give way under your hand.",
    usage: '<TypeBed src="/day.webp" relief="/day-relief.webp" label="Sun over the bay" />',
    props:
      "src is any picture you can load with CORS. relief is an optional greyscale height map where white stands tallest; without one, bright areas rise. Change src and the picture turns over block by block. cell sets the block size in pixels, lift the height of the tallest block, and focus which side of a wide picture to keep in a narrow frame. In a portrait frame, rise lets the picture fill only the lower part while its top edge carries on above, which leaves room for a headline. Give it a label when the picture carries meaning; otherwise it is hidden from screen readers. Pauses offscreen and in hidden tabs, lowers its resolution on slow machines, renders a still frame for reduced motion, and shows the plain picture without WebGL 2.",
    traits: ["reduced-motion", "offscreen-pause", "zero-deps"],
    span: "wide",
  },
  {
    slug: "fluted-glass-shader",
    name: "Fluted glass",
    category: "Shaders",
    description: "Color drifting behind ribbed glass.",
    usage:
      '<FlutedGlassShader colors={["#f1e4d3", "#ff5a36", "#3548e0", "#ffc24a"]} speed={1} />',
    props:
      "colors takes four hex colors and speed is clamped to 0–3; both update uniforms without recompiling. Pauses offscreen and in hidden tabs, renders a still frame for reduced motion, and falls back to a static gradient without WebGL. The first color is the background. The pointer carries one of the lights.",
    traits: shader,
    speed: true,
    span: "wide",
  },
  {
    slug: "marble-shader",
    name: "Marbled ink",
    category: "Shaders",
    description: "Ink rings on water, folding slowly into each other.",
    usage:
      '<MarbleShader colors={["#1b2a6b", "#f3eee2", "#d9472b", "#8fb7d9"]} speed={1} />',
    props:
      "colors takes four hex colors and speed is clamped to 0–3; both update uniforms without recompiling. Pauses offscreen and in hidden tabs, renders a still frame for reduced motion, and falls back to a static gradient without WebGL. The pointer parts the ink gently.",
    traits: shader,
    speed: true,
    span: "wide",
  },
  {
    slug: "halftone-shader",
    name: "Halftone print",
    category: "Shaders",
    description: "A sphere printed in three overlapping dot screens.",
    usage:
      '<HalftoneShader colors={["#f6f3ea", "#ffb8a0", "#5fa8e8", "#2a2f6e"]} speed={1} />',
    props:
      "colors takes four hex colors and speed is clamped to 0–3; both update uniforms without recompiling. Pauses offscreen and in hidden tabs, renders a still frame for reduced motion, and falls back to a static gradient without WebGL. The first color is the paper; the other three are inks that multiply where they cross. The light follows the pointer.",
    traits: shader,
    speed: true,
  },
  {
    slug: "mesh-gradient-shader",
    name: "Mesh gradient",
    category: "Shaders",
    description: "Four soft colors drifting through each other, with fine grain.",
    usage: '<MeshGradientShader colors={["#3b1dd4", "#e2187a", "#ff8a3d", "#0aa5c8"]} speed={1} />',
    props: `colors takes up to four hex colors and speed is clamped to 0–3; both update uniforms without recompiling. Ambient: no pointer response. Pauses offscreen and in hidden tabs, renders a still frame for reduced motion, and falls back to a static gradient without WebGL.`,
    traits: shader,
    speed: true,
  },
  {
    slug: "contours-shader",
    name: "Contours",
    category: "Shaders",
    description: "Topographic lines drifting over a slowly shifting landscape.",
    usage: '<ContoursShader color="#6ee7b7" speed={1} />',
    props: `${shaderProps} Lines stay crisp at any size because their width comes from the terrain's slope; every fifth is a brighter index line. The pointer nudges the map slightly.`,
    traits: shader,
    color: "#6ee7b7",
    speed: true,
    span: "wide",
  },
  {
    slug: "light-rays-shader",
    name: "Light rays",
    category: "Shaders",
    description: "Shafts of light falling from above, with dust drifting through them.",
    usage: '<LightRaysShader color="#c8d8ff" speed={1} />',
    props: `${shaderProps} Ambient: no pointer response.`,
    traits: shader,
    color: "#c8d8ff",
    speed: true,
  },
  {
    slug: "aurora-shader",
    name: "Aurora",
    category: "Shaders",
    description: "Slow curtains of light folding across a night sky.",
    usage: '<AuroraShader color="#5eead4" speed={1} />',
    props: `${shaderProps} Ambient: no pointer response.`,
    traits: shader,
    color: "#5eead4",
    speed: true,
    span: "wide",
  },
  {
    slug: "dither-shader",
    name: "Dither terrain",
    category: "Shaders",
    description: "A changing topography of pixels, noise, and light.",
    usage: '<DitherShader color="#c5dacb" speed={0.8} />',
    props: `${shaderProps} The pointer raises the terrain beneath it.`,
    traits: shader,
    color: "#c5dacb",
    speed: true,
  },
  {
    slug: "horizon-shader",
    name: "Horizon",
    category: "Shaders",
    description: "Dawn breaking along the curve of a planet.",
    usage: '<HorizonShader color="#6f8bff" speed={1} />',
    props: `${shaderProps} The pointer moves the light along the rim.`,
    traits: shader,
    color: "#6f8bff",
    speed: true,
    span: "wide",
  },
];
export function exportName(slug: string) {
  return slug
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("");
}
