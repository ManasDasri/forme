import type { ReactNode } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { glyph, type DemoProps } from "../demos";
import { ContextMenu } from "../registry/context-menu";
import { DropdownMenu } from "../registry/dropdown-menu";
import { ModalDialog } from "../registry/modal-dialog";
import { Pagination } from "../registry/pagination";
import { Popover } from "../registry/popover";
import { SidePanel } from "../registry/side-panel";
import "./overlays.css";

const art = (name: string) => <img src={`/images/art/${name}.webp`} alt="" draggable={false} />;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function DeleteAlbum() {
  const [gone, setGone] = useState(false);
  return (
    <div className="demo-album">
      <div className="demo-album-art" data-gone={gone || undefined}>
        {art("tide")}
      </div>
      <strong>Faroe Islands</strong>
      <p role="status">{gone ? "Deleted, kept for 30 days" : "214 photos, shared with Ingrid"}</p>
      {gone ? (
        <button type="button" className="demo-album-button is-quiet" onClick={() => setGone(false)}>
          Put it back
        </button>
      ) : (
        <ModalDialog
          destructive
          title="Delete Faroe Islands?"
          confirm="Delete album"
          cancel="Keep it"
          typeToConfirm="Faroe"
          onConfirm={async () => {
            await wait(1300);
            setTimeout(() => setGone(true), 420);
          }}
          trigger={
            <button type="button" className="demo-album-button">
              Delete album
            </button>
          }
        >
          All 214 photos go, including the 61 Ingrid added. You can put them back for 30 days. After that, nobody can.
        </ModalDialog>
      )}
    </div>
  );
}

const songs = [
  { title: "Slow Onions", artist: "Rosa Quintana", length: "4:12" },
  { title: "Butter First", artist: "The Kowalczyks", length: "2:58" },
  { title: "Mind the Lid", artist: "Adaeze Bell", length: "3:31" },
];
function Playlist() {
  const [list, setList] = useState(songs);
  const [sort, setSort] = useState("added");
  const [lengths, setLengths] = useState(true);
  const [offline, setOffline] = useState(false);
  const order = (value: string) => {
    setSort(value);
    setList(value === "added" ? songs : [...songs].sort((a, b) => a[value as "title"].localeCompare(b[value as "title"])));
  };
  return (
    <div className="demo-playlist">
      <header>
        <div>
          <strong>Sunday cooking</strong>
          <span>{list.length ? (offline ? "Saved on this phone" : "Streaming") : "Nothing on"}</span>
        </div>
        <DropdownMenu
          label="Playlist options"
          trigger={
            <button type="button" aria-label="Playlist options">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h.01M12 12h.01M19 12h.01" />
              </svg>
            </button>
          }
          items={[
            {
              label: "Reverse the order",
              icon: glyph("M8 5v14m0 0-3.500-3.500M8 19l3.500-3.500M16 19V5m0 0-3.500 3.500M16 5l3.500 3.500"),
              disabled: !list.length,
              onSelect: () => setList([...list].reverse()),
            },
            {
              kind: "menu",
              label: "Sort by",
              icon: glyph("M5 7h14M5 12h9M5 17h5"),
              items: [
                {
                  kind: "choice",
                  label: "Sort by",
                  value: sort,
                  onChange: order,
                  options: [
                    { value: "added", label: "Added" },
                    { value: "title", label: "Title" },
                    { value: "artist", label: "Artist" },
                    { value: "length", label: "Length" },
                  ],
                },
              ],
            },
            { kind: "line" },
            { kind: "check", label: "Keep offline", icon: glyph("M12 4v11m0 0-4-4m4 4 4-4M5 19h14"), checked: offline, onChange: setOffline },
            { kind: "check", label: "Show lengths", icon: glyph("M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12v4l2.500 2.500"), checked: lengths, onChange: setLengths },
            { kind: "line" },
            list.length
              ? { label: "Empty the playlist", icon: glyph("M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"), destructive: true, onSelect: () => setList([]) }
              : { label: "Put the songs back", icon: glyph("M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2"), onSelect: () => order("added") },
          ]}
        />
      </header>
      <ul>
        {list.map((s) => (
          <li key={s.title}>
            <span>
              {s.title}
              <small>{s.artist}</small>
            </span>
            {lengths && <time>{s.length}</time>}
          </li>
        ))}
        {!list.length && <li className="is-empty">Quiet kitchen. Put the songs back from the menu.</li>}
      </ul>
    </div>
  );
}

const photos = { tide: "Full moon, low tide", orchard: "The orchard", "night-bus": "Night bus", hare: "Hare, unbothered" };
type Photo = { turn: number; grey: boolean; loved: boolean; gone: boolean };
function Photos() {
  const [state, setState] = useState<Record<string, Partial<Photo>>>({ orchard: { loved: true } });
  const change = (id: string, next: Partial<Photo>) => setState((s) => ({ ...s, [id]: { ...s[id], ...next } }));
  return (
    <div className="demo-photos">
      <div>
        {Object.entries(photos).map(([id, name]) => {
          const { turn = 0, grey, loved, gone } = state[id] ?? {};
          return (
            <div key={id} className="demo-photo-slot">
              {gone ? (
                <button type="button" autoFocus className="demo-photo-back" onClick={() => change(id, { gone: false })}>
                  Put it back
                </button>
              ) : (
                <ContextMenu
                  label={`${name}, options`}
                  items={[
                    {
                      label: loved ? "No longer a favourite" : "Favourite",
                      icon: glyph("M12 19.500C6.500 15.500 4 12.500 4 9.300 4 6.900 5.900 5 8.200 5c1.600 0 3 .9 3.800 2.300C12.800 5.900 14.200 5 15.800 5 18.100 5 20 6.900 20 9.300c0 3.200-2.500 6.200-8 10.200Z"),
                      onSelect: () => change(id, { loved: !loved }),
                    },
                    { label: "Turn it", icon: glyph("M19 12a7 7 0 1 1-2.200-5.100L19 9m0-4.500V9h-4.500"), onSelect: () => change(id, { turn: turn + 90 }) },
                    {
                      label: grey ? "Bring back the colour" : "Black and white",
                      icon: glyph("M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 0v16M12 8h3.800M12 12h7.500M12 16h3.800"),
                      onSelect: () => change(id, { grey: !grey }),
                    },
                    { kind: "line" },
                    { label: "Remove", icon: glyph("M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"), destructive: true, onSelect: () => change(id, { gone: true }) },
                  ]}
                >
                  <button type="button" className="demo-photo" aria-label={`${name}${loved ? ", favourite" : ""}`} onClick={() => change(id, { loved: !loved })}>
                    <img src={`/images/art/${id}.webp`} alt="" draggable={false} style={{ rotate: `${turn}deg`, filter: `grayscale(${grey ? 1 : 0})` }} />
                    <svg viewBox="0 0 24 24" aria-hidden="true" data-on={loved || undefined}>
                      <path d="M12 19.500C6.500 15.500 4 12.500 4 9.300 4 6.900 5.900 5 8.200 5c1.600 0 3 .9 3.800 2.300C12.800 5.900 14.200 5 15.800 5 18.100 5 20 6.900 20 9.300c0 3.200-2.500 6.200-8 10.200Z" />
                    </svg>
                  </button>
                </ContextMenu>
              )}
            </div>
          );
        })}
      </div>
      <p>Right-click a picture, or press and hold.</p>
    </div>
  );
}

const inks = ["#2b3fd0", "#a3301a", "#17493b", "#4b1e3f"];
function Share() {
  const field = useId();
  const [people, setPeople] = useState([
    { name: "Wanjiru Kamau", access: "owner" },
    { name: "Tomasz Lis", access: "edit" },
  ]);
  const face = (name: string, i: number) => (
    <i key={name} style={{ background: inks[i % inks.length] }} aria-hidden="true">
      {name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")}
    </i>
  );
  return (
    <div className="demo-rota">
      <header>
        <strong>Allotment rota</strong>
        <Popover label="Share the allotment rota" trigger={<button type="button" className="demo-rota-share">Share</button>}>
          <div className="demo-share">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = new FormData(form);
                const name = String(data.get("email"))
                  .split("@")[0]
                  .split(/[._+-]+/)
                  .filter(Boolean)
                  .map((w) => w[0].toUpperCase() + w.slice(1))
                  .join(" ");
                if (!name) return;
                setPeople((all) => [...all.filter((p) => p.name !== name), { name, access: String(data.get("access")) }]);
                form.reset();
                form.querySelector("input")!.focus();
              }}
            >
              <label htmlFor={field}>Invite someone</label>
              <input id={field} name="email" type="email" required placeholder="amara@example.com" autoComplete="off" />
              <div>
                <select name="access" aria-label="They can" defaultValue="edit">
                  <option value="edit">Can edit</option>
                  <option value="view">Can view</option>
                </select>
                <button type="submit">Invite</button>
              </div>
            </form>
            <ul>
              {people.map((p, i) => (
                <li key={p.name}>
                  {face(p.name, i)}
                  <span>{p.name}</span>
                  {p.access === "owner" ? (
                    <small>Owner</small>
                  ) : (
                    <select
                      aria-label={`${p.name} can`}
                      value={p.access}
                      onChange={(e) =>
                        setPeople((all) => (e.target.value === "none" ? all.filter((q) => q !== p) : all.map((q) => (q === p ? { ...q, access: e.target.value } : q))))
                      }
                    >
                      <option value="edit">Can edit</option>
                      <option value="view">Can view</option>
                      <option value="none">Remove</option>
                    </select>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </Popover>
      </header>
      <dl>
        <dt>Monday</dt>
        <dd>Wanjiru waters</dd>
        <dt>Wednesday</dt>
        <dd>Tomasz weeds</dd>
        <dt>Saturday</dt>
        <dd>Whoever wakes up</dd>
      </dl>
      <footer>
        <span>{people.slice(0, 4).map((p, i) => face(p.name, i))}</span>
        {people.length === 1 ? "Only Wanjiru, for now" : `${people.length} people`}
      </footer>
    </div>
  );
}

const jobs = [
  { what: "Green folding bike", fault: "Squeaks, but only uphill", who: "Femke de Vries", due: "Thursday", cost: "€24", note: "Bottom bracket. Cleaned, greased, then ridden over the bridge twice to be sure." },
  { what: "Child's scooter", fault: "Front wheel has opinions", who: "Babajide Cole", due: "Today", cost: "€12", note: "New bearing. Also removed a surprising amount of string." },
  { what: "Cargo bike", fault: "Brakes work, eventually", who: "Linh Tran", due: "Friday", cost: "€86", note: "Pads front and back, one new cable. Tell Linh the bell was already like that." },
  { what: "Racing bike", fault: "Wintered in a canal", who: "Mateus Rocha", due: "No promises", cost: "€140", note: "Chain, cassette, both hubs. The frame is fine, which nobody expected." },
];
function Workshop() {
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(1);
  const [shown, setShown] = useState(1);
  const [done, setDone] = useState<number[]>([]);
  useLayoutEffect(() => {
    if (host.current!.clientWidth < 520) setAt(null);
  }, []);
  const go = (i: number) => {
    setAt(i);
    setShown(i);
  };
  const job = jobs[shown];
  const collected = done.includes(shown);
  return (
    <div ref={host} className="demo-shop">
      <ul>
        {jobs.map((j, i) => (
          <li key={j.what}>
            <button type="button" aria-pressed={at === i} data-done={done.includes(i) || undefined} onClick={() => (at === i ? setAt(null) : go(i))}>
              <span>
                <b>{j.what}</b>
                <small>{j.fault}</small>
              </span>
              <em>{done.includes(i) ? "Collected" : j.due}</em>
            </button>
          </li>
        ))}
      </ul>
      <SidePanel
        contained
        open={at !== null}
        onClose={() => {
          setAt(null);
          host.current!.querySelectorAll<HTMLElement>("li > button")[shown].focus({ preventScroll: true });
        }}
        title={job.what}
        defaultWidth={310}
        minWidth={270}
        maxWidth={400}
        onPrevious={shown > 0 ? () => go(shown - 1) : undefined}
        onNext={shown < jobs.length - 1 ? () => go(shown + 1) : undefined}
      >
        <div className="demo-job">
          <p>{job.note}</p>
          <dl>
            <dt>{job.who}</dt>
            <dd>{job.cost}</dd>
          </dl>
          <button type="button" onClick={() => setDone(collected ? done.filter((d) => d !== shown) : [...done, shown])}>
            {collected ? "Not collected after all" : "Mark as collected"}
          </button>
        </div>
      </SidePanel>
    </div>
  );
}

const things = ["Umbrella, black", "One glove, left", "Trombone, no case", "Umbrella, also black", "Birthday cake, half", "House keys, seven", "Library book, overdue", "Ski, single", "Thermos, still warm", "Wedding speech", "Chess set, no king"];
const places = ["Tram 12, Monday", "Tram 17, upstairs somehow", "Tram 11, last seat", "Tram 13, Friday night", "Depot floor", "Tram 18, under a coat", "Tram 19, Sunday", "Stop at the harbour", "Tram 12 again"];
function LostProperty() {
  const [page, setPage] = useState(6);
  return (
    <div className="demo-lost">
      <ul aria-label={`Lost property, page ${page}`}>
        {[0, 1, 2].map((n) => {
          const i = (page - 1) * 3 + n;
          return (
            <li key={n}>
              <span>
                <b>{things[(i * 5) % things.length]}</b>
                <small>{places[(i * 7) % places.length]}</small>
              </span>
              <em>{412 - i}</em>
            </li>
          );
        })}
      </ul>
      <Pagination label="Lost property pages" page={page} pages={32} onChange={setPage} />
    </div>
  );
}

export const overlays: Record<string, (p: DemoProps) => ReactNode> = {
  "modal-dialog": () => <DeleteAlbum />,
  "dropdown-menu": () => <Playlist />,
  "context-menu": () => <Photos />,
  "popover": () => <Share />,
  "side-panel": () => <Workshop />,
  "pagination": () => <LostProperty />,
};
