import { useState, type ReactNode } from "react";
import { glyph, type DemoProps } from "../demos";
import { BarChart } from "../registry/bar-chart";
import { DataTable, type DataColumn } from "../registry/data-table";
import { DonutChart } from "../registry/donut-chart";
import { OrderTracker, type OrderEvent } from "../registry/order-tracker";
import { PlanCard } from "../registry/plan-card";
import { ProductCard } from "../registry/product-card";
import { toast } from "../registry/toast";
import { UsageMeter } from "../registry/usage-meter";
import "./figures.css";

interface Invoice {
  id: string;
  client: string;
  work: string;
  issued: string;
  due: string;
  amount: number;
  state: "Paid" | "Waiting" | "Late";
}
const invoice = (id: string, client: string, work: string, issued: string, due: string, amount: number, state: Invoice["state"]): Invoice => ({ id, client, work, issued, due, amount, state });
const invoices = [
  invoice("1042", "Halloran Ferries", "Timetable posters", "2027-02-01", "2027-03-03", 2480, "Late"),
  invoice("1043", "Okafor Dental", "Waiting room signs", "2027-02-04", "2027-03-06", 960, "Paid"),
  invoice("1044", "Museu do Sal", "Exhibition guide, 64 pages", "2027-02-09", "2027-03-11", 7350, "Waiting"),
  invoice("1045", "Tanaka Cycles", "Frame decals", "2027-02-11", "2027-03-13", 415, "Paid"),
  invoice("1046", "Little Pilgrim Bakery", "Bread bags, second run", "2027-02-15", "2027-03-17", 1290, "Late"),
  invoice("1047", "Varga & Daughters", "Label redesign", "2027-02-18", "2027-03-20", 3800, "Waiting"),
  invoice("1048", "Northside Swim Club", "Lane numbers", "2027-02-22", "2027-03-24", 640, "Waiting"),
  invoice("1049", "Banerjee Tea Rooms", "Menus and a very long sign", "2027-02-25", "2027-03-27", 1875, "Paid"),
  invoice("1050", "Studio Quist", "Moving cards", "2027-03-01", "2027-03-31", 220, "Waiting"),
];
const day = (iso: string) => new Date(`${iso}T00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" });
const invoiceColumns: DataColumn<Invoice>[] = [
  { key: "client", label: "Client" },
  { key: "amount", label: "Amount", align: "end", format: (r) => `$${r.amount.toLocaleString("en-US")}` },
  { key: "state", label: "Status", format: (r) => <span className={`demo-invoice is-${r.state.toLowerCase()}`}>{r.state}</span> },
  { key: "due", label: "Due", format: (r) => day(r.due) },
  { key: "work", label: "Work" },
  { key: "issued", label: "Issued", format: (r) => day(r.issued) },
  { key: "id", label: "Invoice", align: "end" },
];
function Invoices() {
  const [rows, setRows] = useState(invoices);
  const [undo, setUndo] = useState(invoices);
  return (
    <DataTable
      label="Invoices"
      columns={invoiceColumns}
      rows={rows}
      rowKey={(r) => r.id}
      maxHeight="min(100cqh - 44px, 478px)"
      empty={
        <>
          <p className="demo-invoice-none">No invoices left. Enjoy it while it lasts.</p>
          <button type="button" className="demo-invoice-back" onClick={() => setRows(undo)}>
            Bring them back
          </button>
        </>
      }
      actions={[
        { label: "Mark paid", onClick: (picked) => setRows(rows.map((r) => (picked.includes(r) ? { ...r, state: "Paid" } : r))) },
        {
          label: "Delete",
          onClick: (picked) => {
            setUndo(rows);
            setRows(rows.filter((r) => !picked.includes(r)));
          },
        },
      ]}
    />
  );
}

const weeks = [
  { name: "Loaves sold, two weeks ago", sold: [0, 214, 238, 251, 337, 402, 296] },
  { name: "Loaves sold, last week", sold: [0, 243, 226, 288, 351, 438, 274] },
  { name: "Loaves sold, this week", sold: [0, 268, 231, 262, 379, 451, 318] },
];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function Loaves() {
  const [week, setWeek] = useState(2);
  return (
    <div className="demo-loaves">
      <BarChart label={weeks[week].name} data={weekdays.map((label, i) => ({ label, value: weeks[week].sold[i] }))} target={{ value: 240, label: "break even" }} />
      <div className="demo-loaves-turn">
        <button type="button" aria-label="Week before" disabled={!week} onClick={() => setWeek(week - 1)}>
          {glyph("m14 6-6 6 6 6")}
        </button>
        <button type="button" aria-label="Week after" disabled={week === 2} onClick={() => setWeek(week + 1)}>
          {glyph("m10 6 6 6-6 6")}
        </button>
      </div>
    </div>
  );
}

function Storage() {
  const [extra, setExtra] = useState(0);
  const full = extra > 30;
  return (
    <div className="demo-storage">
      <UsageMeter
        label="Family storage"
        limit={200}
        perDay={1.6}
        format={(v) => `${v} GB`}
        parts={[
          { label: "Photos", value: 88 },
          { label: "Videos", value: 61 + extra },
          { label: "Old phone", value: 22 },
          { label: "Mail", value: 14 },
        ]}
      />
      <button type="button" onClick={() => setExtra(full ? 0 : extra + 12)}>
        {full ? "Think better of it" : "Add a school play, 12 GB"}
      </button>
    </div>
  );
}

const journey: OrderEvent[] = [
  { at: "Wed 07:52", text: "On the van with Marisol, stop 14 of 31" },
  { at: "Wed 05:20", text: "Arrived at the Leith depot" },
  { at: "Tue 18:40", text: "Left the workshop in Kelso" },
  { at: "Tue 14:10", text: "Wrapped, labelled, and wrapped again" },
  { at: "Mon 09:32", text: "Order placed" },
];
const parcels = {
  Moving: { expected: "Today, 2 to 4 pm", current: 2, along: 0.45, note: "Marisol has nine stops before yours.", history: journey },
  Late: {
    status: "delayed" as const,
    expected: "Tomorrow, 9 to 11 am",
    current: 2,
    along: 0.2,
    note: "The bridge is shut for wind. Change the day if that is no good.",
    action: "Pick another day",
    history: [{ at: "Wed 11:15", text: "Bridge closed, van turned back" }, ...journey],
  },
  Missed: {
    status: "failed" as const,
    expected: "Waiting for you",
    current: 2,
    along: 0.93,
    note: "We knocked at 2:40. Choose a new time or a neighbour by Friday.",
    action: "Try again",
    history: [{ at: "Wed 14:40", text: "No answer, card left" }, ...journey],
  },
  Arrived: { expected: "Delivered at 2:51 pm", current: 3, note: "Left by the door, out of the rain.", history: [{ at: "Wed 14:51", text: "Left by the door" }, ...journey] },
};
type Parcel = keyof typeof parcels;
function Stool() {
  const [now, setNow] = useState<Parcel>("Moving");
  const parcel = parcels[now];
  return (
    <div className="demo-stool">
      <OrderTracker
        title="Three-legged stool, ash"
        {...parcel}
        action={"action" in parcel ? { label: parcel.action, onClick: () => setNow("Moving") } : undefined}
        steps={[
          { label: "Ordered", at: "Mon 09:32" },
          { label: "Packed", at: "Tue 14:10" },
          { label: "On the van", at: "Wed 07:52" },
          { label: "At your door", at: now === "Arrived" ? "Wed 14:51" : now === "Late" ? "Thursday" : "Wednesday" },
        ]}
      />
      <div className="demo-stool-states" role="group" aria-label="Try a state">
        {(Object.keys(parcels) as Parcel[]).map((name) => (
          <button key={name} type="button" aria-pressed={name === now} onClick={() => setNow(name)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export const Mug = () => (
  <svg viewBox="0 0 220 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="demo-mug">
    <defs>
      <linearGradient id="demo-mug-side">
        <stop offset="0" stopOpacity=".34" />
        <stop offset=".1" stopOpacity=".12" />
        <stop offset=".26" stopOpacity="0" />
        <stop offset=".55" stopOpacity=".04" />
        <stop offset=".8" stopOpacity=".26" />
        <stop offset=".94" stopOpacity=".46" />
        <stop offset="1" stopOpacity=".34" />
      </linearGradient>
      <linearGradient id="demo-mug-inside">
        <stop offset="0" stopColor="#b9b5aa" />
        <stop offset=".35" stopColor="#dedacf" />
        <stop offset="1" stopColor="#fffdf7" />
      </linearGradient>
      <linearGradient id="demo-mug-under" x2="0" y2="1">
        <stop offset="0" stopOpacity=".3" />
        <stop offset="1" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="demo-mug-floor">
        <stop offset="0" stopOpacity=".42" />
        <stop offset=".6" stopOpacity=".2" />
        <stop offset="1" stopOpacity="0" />
      </radialGradient>
      <filter id="demo-mug-soft" x="-50%" width="200%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <clipPath id="demo-mug-shape">
        <path d="M45 34 49.5 122c.4 6 5 8.6 12 10 18 3.4 43 3.4 61 0 7-1.4 11.6-4 12-10L139 34Z" />
      </clipPath>
    </defs>
    <ellipse cx="106" cy="133" rx="84" ry="10" fill="url(#demo-mug-floor)" />
    <g className="demo-mug-body">
      <g fill="none" strokeLinecap="round">
        <path stroke="var(--forme-product-color)" strokeWidth="10.5" d="M135 53c21-6 38 3 37 23-1 19-17 31-39 30" />
        <path stroke="#000" strokeOpacity=".3" strokeWidth="4" d="M136 57.5c18-5 32 2 31.5 18.5-.8 16-15 26-33.5 25.5" />
        <path stroke="#000" strokeOpacity=".22" strokeWidth="3" d="M175 78c-1.5 18-17 31-41 31.5" />
        <path stroke="#fff" strokeOpacity=".55" strokeWidth="2" d="M146 49.5c13-1.5 24 4 27 15" />
      </g>
      <g clipPath="url(#demo-mug-shape)">
        <path fill="var(--forme-product-color)" d="M40 30h104v110H40Z" />
        <path fill="#fff" fillOpacity=".62" d="M76.5 61.8a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M54.9 91.8a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M98.1 121.0a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M54.3 57.1a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M128.9 99.2a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M97.6 80.9a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M52.7 117.0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M84.0 92.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M96.4 103.2a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M65.7 103.1a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M113.7 86.3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M55.3 73.4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M122.3 106.9a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M99.6 55.7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M127.7 82.9a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M122.3 74.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M87.1 115.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M53.5 104.7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M72.7 80.1a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M117.6 117.4a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M107.7 126.9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M129.5 61.8a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M105.6 93.6a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M79.6 52.0a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M119.7 127.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M89.5 74.3a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M71.3 114.7a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M92.2 66.0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M107.3 70.4a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M67.5 92.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M64.8 68.7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M116.5 56.6a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M82.8 123.9a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M63.4 59.9a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M60.8 127.0a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M118.2 66.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M114.3 97.5a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M62.0 83.7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0M76.1 106.3a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0M107.9 80.0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M129.6 125.9a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M69.3 125.3a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0M129.5 116.6a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0M93.3 89.3a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0" />
        <path fill="url(#demo-mug-side)" d="M45 30h94v110H45Z" />
        <path fill="url(#demo-mug-under)" d="M45 34a47 10.5 0 0 0 94 0v12a47 10.5 0 0 1-94 0Z" />
        <path fill="#fff" fillOpacity=".55" filter="url(#demo-mug-soft)" d="M61 52c4 1.5 7 2 11 2.5l1.5 62c-3.5-.3-6-.8-9-1.5Z" />
        <path fill="#fff" fillOpacity=".5" d="M64 54.5c1.5.5 2.5.7 4 1l1.5 40c-1.3-.2-2.3-.4-3.5-.8Z" />
        <path fill="none" stroke="#1d2433" strokeWidth="4" d="M49 124c1 6 6 8 13 9.3 17 3 43 3 60 0 7-1.3 12-3.3 13-9.3" />
      </g>
      <ellipse cx="92" cy="34" rx="47" ry="10.5" fill="url(#demo-mug-inside)" />
      <path fill="#000" fillOpacity=".16" d="M45 34a47 10.5 0 0 1 94 0c-6-5-24-7.5-47-7.5S51 29 45 34Z" />
      <ellipse cx="92" cy="34" rx="47" ry="10.5" fill="none" stroke="#1d2433" strokeWidth="3.6" />
      <path fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round" d="M51 39.5c6 3 15 4.6 26 5.2M118 25.6c7 1 13 2.8 16.5 5" />
    </g>
  </svg>
);

export const figures: Record<string, (p: DemoProps) => ReactNode> = {
  "data-table": () => <Invoices />,
  "bar-chart": () => <Loaves />,
  "donut-chart": () => (
    <DonutChart
      label="Spent in March"
      format={(v) => `$${v.toLocaleString("en-US")}`}
      parts={[
        { label: "Rent", value: 1180 },
        { label: "Groceries", value: 486 },
        { label: "Childcare", value: 420 },
        { label: "Eating out", value: 214 },
        { label: "Trains", value: 168 },
        { label: "Piano tuning", value: 60 },
        { label: "Phone", value: 45 },
        { label: "Stamps", value: 12 },
      ]}
    />
  ),
  "usage-meter": () => <Storage />,
  "order-tracker": () => <Stool />,
  "plan-card": () => (
    <PlanCard
      label="Plans for a small studio"
      recommended="Studio"
      onChoose={(plan, yearly) => toast(`${plan.name}, paid ${yearly ? "yearly" : "monthly"}`, { description: "Hook onChoose up to your checkout." })}
      plans={[
        { name: "Solo", monthly: 12, yearly: 120, features: { Projects: 3, Storage: "10 GB", Guests: false, Backups: "Weekly" } },
        { name: "Studio", monthly: 24, yearly: 240, features: { Projects: 40, Storage: "200 GB", Guests: 10, Backups: "Weekly" } },
        { name: "Agency", monthly: 60, yearly: 600, features: { Projects: Infinity, Storage: "2 TB", Guests: Infinity, Backups: "Hourly" } },
      ]}
    />
  ),
  "product-card": () => (
    <ProductCard
      name="Enamel camp mug"
      price="$18"
      picture={<Mug />}
      colors={[
        { name: "Tomato", color: "#d8432a", soldOut: ["L"] },
        { name: "Pine", color: "#1f5a48" },
        { name: "Cream", color: "#eadfc4", soldOut: ["S"] },
        { name: "Harbor", color: "#33509e", soldOut: ["S", "L"] },
      ]}
      sizes={[
        { label: "S", name: "250 ml" },
        { label: "M", name: "350 ml" },
        { label: "L", name: "500 ml" },
      ]}
    />
  ),
};
