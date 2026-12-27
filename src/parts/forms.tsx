import type { ReactNode } from "react";
import { useState } from "react";
import type { DemoProps } from "../demos";
import { Combobox } from "../registry/combobox";
import { RadioCards } from "../registry/radio-cards";
import { RangeSlider } from "../registry/range-slider";
import { SelectMenu } from "../registry/select-menu";
import { TextField } from "../registry/text-field";
import { TimeSlots } from "../registry/time-slots";
import "./forms.css";

function KilnBooking() {
  const [booked, setBooked] = useState(false);
  return (
    <form
      className="demo-kiln"
      onChange={() => setBooked(false)}
      onSubmit={(e) => {
        e.preventDefault();
        setBooked(true);
      }}
    >
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        hint="We write once, when your pot is out"
        validate={(v) =>
          !v.trim()
            ? "We need somewhere to write to."
            : !v.includes("@")
              ? "An email address has an @ in it."
              : !/@[^@\s]+\.[^@\s]{2,}$/.test(v) && `Something is missing after the @.`
        }
      />
      <TextField
        label="Height of your pot"
        name="height"
        inputMode="decimal"
        suffix="cm"
        required
        hint="Lid on, if it has one"
        validate={(v) => {
          const n = Number(v.replace(",", "."));
          return !v.trim()
            ? "Measure it first. We can wait."
            : !(n > 0)
              ? "Just the number, such as 24."
              : n > 40 && "The kiln is 40 cm tall inside.";
        }}
      />
      <TextField className="demo-kiln-note" label="Note for Ilse" name="note" multiline limit={90} hint="Glaze, cracks, worries" />
      <button type="submit" data-done={booked || undefined}>
        <span>Book a shelf</span>
        <span role="status">{booked && "Booked for Thursday"}</span>
      </button>
    </form>
  );
}

const line = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const speakers = [
  {
    value: "phone",
    label: "This phone",
    description: "Quietly, to yourself",
    icon: line("M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3ZM11 18h2"),
  },
  {
    value: "kitchen",
    label: "Kitchen shelf",
    description: "The small one by the kettle",
    group: "Downstairs",
    icon: line("M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 15a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0-11h.01"),
  },
  {
    value: "living",
    label: "Living room",
    description: "Two speakers, as a pair",
    group: "Downstairs",
    icon: line("M4.5 4h4A1.5 1.5 0 0 1 10 5.5v13A1.5 1.5 0 0 1 8.5 20h-4A1.5 1.5 0 0 1 3 18.5v-13A1.5 1.5 0 0 1 4.5 4Zm11 0h4A1.5 1.5 0 0 1 21 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 15.5 4Zm-9 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm-11-8h.01m10.99 0h.01"),
  },
  {
    value: "bath",
    label: "Bathroom radio",
    description: "Survives steam and singing",
    group: "Upstairs",
    icon: line("M5 9h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm2-.2L16.5 4M8.5 17a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm6-4.5H18M14.5 16.5H18"),
  },
  {
    value: "attic",
    label: "Attic",
    description: "Unplugged since March",
    group: "Upstairs",
    disabled: true,
    icon: line("m3 11.5 9-7.5 9 7.5M5.5 9.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5M12 16.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"),
  },
];

const cities = Object.entries({
  Portugal: ["Lisbon", "Porto", "Évora", "Faro"],
  Poland: ["Łódź", "Kraków", "Gdańsk", "Wrocław"],
  Norway: ["Tromsø", "Bergen", "Ålesund"],
  Sweden: ["Malmö", "Göteborg", "Umeå"],
  Iceland: ["Reykjavík", "Akureyri"],
  Brazil: ["São Paulo", "Belém", "Florianópolis"],
  Mexico: ["Mérida", "Oaxaca", "León"],
  Japan: ["Osaka", "Kanazawa", "Sapporo"],
  India: ["Kochi", "Jaipur", "Pune"],
  Kenya: ["Nairobi", "Mombasa", "Kisumu"],
  Turkey: ["İzmir", "Eskişehir", "Trabzon"],
  Vietnam: ["Đà Nẵng", "Huế", "Hội An"],
})
  .flatMap(([detail, names]) => names.map((label) => ({ value: label, label, detail })))
  .sort((a, b) => a.label.localeCompare(b.label, "en"));

const delivery = [
  {
    value: "bike",
    title: "By bicycle",
    description: "Today, before 7 in the evening",
    meta: "€6.50",
    icon: line("M5.5 19.5a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4Zm13 0a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4ZM5.5 15.8h5.7L8.8 8.6h6.9l2.8 7.2M11.2 15.8l4.5-7.2-.9-3.1h3M8.8 8.6l-.6-2.1M6.7 6.3h3.2"),
  },
  {
    value: "post",
    title: "By post",
    description: "Thursday, or Friday if it rains",
    meta: "€3.20",
    icon: line("M4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9A1.5 1.5 0 0 1 4.5 6Zm-1 1 8.5 6.5L20.5 7"),
  },
  {
    value: "collect",
    title: "Fetch it yourself",
    description: "From Halima, by the bridge",
    meta: "Free",
    icon: line("M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M4.5 4h15L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM10 20v-5h4v5"),
  },
];

/** How many stays there are at each price, in steps of €10 from €20. */
const stays = [1, 2, 4, 7, 9, 14, 19, 22, 26, 24, 27, 21, 18, 19, 13, 11, 12, 8, 6, 7, 4, 5, 3, 2, 3, 1, 2, 0, 1, 1, 0, 1].flatMap((many, i) =>
  Array.from({ length: many }, (_, k) => 20 + i * 10 + ((k * 7) % 10)),
);

const week = (
  [
    ["2027-03-08", "09:00x 09:45 11:00 13:30 14:15x 15:00 17:30 18:15x"],
    ["2027-03-09", "09:00 09:45x 11:00x 13:30x 14:15 15:00x 17:30"],
    ["2027-03-10", "09:00x 09:45x 11:00x 13:30x 14:15x 15:00x"],
    ["2027-03-11", "09:00 09:45 11:00x 13:30 14:15 15:00 17:30x 18:15"],
    ["2027-03-12", "09:00x 09:45x 11:00 13:30x 14:15x 15:00"],
    ["2027-03-13", "10:00 10:45x 11:30"],
    ["2027-03-15", "09:00 09:45 11:00 13:30 14:15x 15:00 17:30 18:15"],
  ] as const
).map(([date, slots]) => ({
  date,
  slots: slots.split(" ").map((s) => ({ time: s.slice(0, 5), taken: s.endsWith("x") })),
}));

/** A press on these is meant for the part, so it must not open the docs. */
const Own = ({ children }: { children: ReactNode }) => (
  <div className="demo-own" onClick={(e) => e.stopPropagation()}>
    {children}
  </div>
);

export const forms: Record<string, (p: DemoProps) => ReactNode> = {
  "text-field": () => <KilnBooking />,
  "select-menu": () => <SelectMenu label="Play it on" name="speaker" options={speakers} defaultValue="living" />,
  "combobox": () => (
    <Own>
      <Combobox label="I would rather be in" name="city" options={cities} placeholder="Try lodz, or tormso" empty="Not on our map yet. A country works too." />
    </Own>
  ),
  "radio-cards": () => (
    <div className="demo-delivery">
      <RadioCards label="How should it reach you?" name="delivery" options={delivery} defaultValue="post" />
    </div>
  ),
  "range-slider": () => (
    <Own>
      <RangeSlider
        label="Price a night"
        name="price"
        unit="€"
        min={20}
        max={340}
        step={5}
        data={stays}
        defaultValue={[70, 165]}
        summary={(n) => (n === 0 ? "Nowhere to sleep" : n === 1 ? "1 cabin" : `${n} cabins`)}
      />
    </Own>
  ),
  "time-slots": () => (
    <div className="demo-delivery">
      <TimeSlots
        label="Bring the bicycle in"
        zone="Lisbon time"
        name="slot"
        days={week}
        onConfirm={() => new Promise((done) => setTimeout(done, 900))}
      />
    </div>
  ),
};
