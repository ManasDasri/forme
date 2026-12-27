import { useEffect, useRef, useState } from "react";
import { Mug } from "./parts/figures";
import { BarChart } from "./registry/bar-chart";
import { DataTable, type DataColumn } from "./registry/data-table";
import { OrderTracker } from "./registry/order-tracker";
import { ProductCard } from "./registry/product-card";
import { RadioCards } from "./registry/radio-cards";
import { SlideButton } from "./registry/slide-button";
import { TextField } from "./registry/text-field";
import { CopyInstall } from "./ui";
import "./shop.css";

const used = ["product-card", "text-field", "radio-cards", "slide-button", "order-tracker", "bar-chart", "data-table"];
const PRICE = 18;
const speeds = {
  tomorrow: { title: "Tomorrow", cost: 4, expected: "Tomorrow, before noon" },
  today: { title: "Today", cost: 7, expected: "Today, before seven" },
};
type Speed = keyof typeof speeds;
type State = "Paid" | "On the van" | "Delivered";
interface Order {
  id: number;
  who: string;
  what: string;
  total: number;
  state: State;
}
const earlier: Order[] = [
  { id: 311, who: "Amina Yusuf", what: "2 cream M", total: 40, state: "On the van" },
  { id: 310, who: "Jonas Weber", what: "1 pine S", total: 25, state: "Delivered" },
  { id: 309, who: "Marguerite Diaz", what: "6 tomato M", total: 112, state: "Delivered" },
];
const week = [
  ["Tue", 9],
  ["Wed", 14],
  ["Thu", 11],
  ["Fri", 17],
  ["Sat", 23],
  ["Sun", 19],
] as const;

/** A shop made only of Forme parts. What you buy on the left turns up on the right. */
export function Shop() {
  const [stage, setStage] = useState<"pick" | "pay" | "wait">("pick");
  const [visit, setVisit] = useState(0);
  const [bag, setBag] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [speed, setSpeed] = useState<Speed>("tomorrow");
  const [orders, setOrders] = useState(earlier);
  const [sold, setSold] = useState(6);
  const you = useRef<HTMLDivElement>(null);
  const shown = useRef(stage);

  const count = Object.values(bag).reduce((sum, n) => sum + n, 0);
  const total = count * PRICE + speeds[speed].cost;
  const mine = stage === "wait" ? orders[0] : undefined;

  useEffect(() => {
    if (shown.current !== stage) you.current?.focus({ preventScroll: true });
    shown.current = stage;
  }, [stage]);
  // The van takes a moment, then it is there.
  const riding = mine?.state === "On the van" ? mine.id : 0;
  useEffect(() => {
    if (!riding) return;
    const timer = setTimeout(() => move(riding, "Delivered"), 3800);
    return () => clearTimeout(timer);
  }, [riding]);

  const move = (id: number, state: State) => setOrders((all) => all.map((o) => (o.id === id ? { ...o, state } : o)));
  const pay = () => {
    const what = Object.entries(bag)
      .filter(([, n]) => n)
      .map(([color, n]) => `${n} ${color}`)
      .join(", ");
    setOrders((all) => [{ id: all[0].id + 1, who: name.trim() || "You", what, total, state: "Paid" }, ...all]);
    setSold((n) => n + count);
    setTimeout(() => setStage("wait"), 900);
  };
  const again = () => {
    setBag({});
    setVisit((n) => n + 1);
    setStage("pick");
  };

  const columns: DataColumn<Order>[] = [
    { key: "who", label: "Customer" },
    {
      key: "state",
      label: "Status",
      format: (o) =>
        o.state === "Paid" ? (
          <button type="button" className="shop-send" onClick={() => move(o.id, "On the van")}>
            Send it
          </button>
        ) : (
          o.state
        ),
    },
    { key: "what", label: "Mugs" },
    { key: "total", label: "Total", align: "end", format: (o) => `$${o.total}` },
  ];

  return (
    <section className="frame section" aria-labelledby="shop-title">
      <header className="section-head">
        <h2 id="shop-title">Now put them to work</h2>
        <p>Buy a mug as the customer, then send it as the shop.</p>
      </header>
      <div className="shop">
        <div className="shop-side" data-ink="blush" ref={you} tabIndex={-1} role="group" aria-label="The customer's side">
          {stage === "pick" && (
            <div className="shop-stage">
              <ProductCard
                key={visit}
                name="Enamel camp mug"
                price={`$${PRICE}`}
                picture={<Mug />}
                colors={[
                  { name: "Tomato", color: "#d8432a" },
                  { name: "Pine", color: "#1f5a48" },
                  { name: "Cream", color: "#eadfc4", soldOut: ["S"] },
                  { name: "Harbor", color: "#33509e" },
                ]}
                sizes={[
                  { label: "S", name: "250 ml" },
                  { label: "M", name: "350 ml" },
                ]}
                onBag={({ color, size, quantity }) => setBag((all) => ({ ...all, [`${color.toLowerCase()} ${size}`]: quantity }))}
              />
              <button type="button" className="shop-next" disabled={!count} onClick={() => setStage("pay")}>
                {count ? `Check out ${count} ${count === 1 ? "mug" : "mugs"}` : "Your bag is empty"}
              </button>
            </div>
          )}
          {stage === "pay" && (
            <div className="shop-stage shop-pay">
              <button type="button" className="shop-back" onClick={again}>
                Start over
              </button>
              <TextField label="Name on the parcel" value={name} onChange={setName} limit={24} autoComplete="off" />
              <RadioCards
                label="When do you want it?"
                value={speed}
                onChange={(v) => setSpeed(v as Speed)}
                options={(Object.keys(speeds) as Speed[]).map((value) => ({ value, title: speeds[value].title, meta: `$${speeds[value].cost}` }))}
              />
              <SlideButton key={total} label={`Slide to pay $${total}`} doneLabel="Paid" onConfirm={pay} />
            </div>
          )}
          {mine && (
            <div className="shop-stage">
              <OrderTracker
                title={mine.what}
                expected={mine.state === "Delivered" ? "It's here" : speeds[speed].expected}
                current={mine.state === "Paid" ? 1 : mine.state === "On the van" ? 2 : 3}
                along={mine.state === "On the van" ? 0.6 : 0}
                note={
                  mine.state === "Paid"
                    ? "Packed. The shop still has to send it, and that's you."
                    : mine.state === "On the van"
                      ? "On its way."
                      : "Left on the step. Out of the rain."
                }
                steps={[{ label: "Paid" }, { label: "Packed" }, { label: "On the van" }, { label: "Your door" }]}
                action={mine.state === "Delivered" ? { label: "Buy another", onClick: again } : undefined}
              />
            </div>
          )}
        </div>
        <div className="shop-side shop-till" data-ink="coal" role="group" aria-label="The shop's side">
          <BarChart label="Mugs sold, last seven days" data={[...week.map(([label, value]) => ({ label, value })), { label: "Today", value: sold }]} />
          <DataTable label="Orders" columns={columns} rows={orders} rowKey={(o) => String(o.id)} maxHeight={286} />
        </div>
      </div>
      <div className="shop-parts">
        <p>Seven parts, one command.</p>
        <CopyInstall slug={used} />
      </div>
    </section>
  );
}
