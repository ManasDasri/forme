import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DemoProps } from "../demos";
import { AvatarFace, AvatarStack } from "../registry/avatar-stack";
import { ChatThread, type ChatMessage } from "../registry/chat-thread";
import { InboxList, type InboxItem } from "../registry/inbox-list";
import { PromptBox, type Prompt } from "../registry/prompt-box";
import { VoiceNote } from "../registry/voice-note";
import "./messages.css";

const gardeners = [
  { name: "Priya Nair", here: true, note: "Turning the compost" },
  { name: "Luca Ferri", here: true, note: "Has the shed key" },
  { name: "Wanjiru Njoroge", here: false, note: "Back on Sunday" },
  { name: "Teo Marchetti", here: true, note: "Looking for the shed key" },
  { name: "Ines Carvalho", here: true, note: "Watering the beans" },
  { name: "Oskar Lindqvist", here: false, note: "Took the good trowel" },
  { name: "Ngozi Eze", here: true, note: "Judging the carrots" },
  { name: "Yusuf Demir", here: false, note: "Paid until March" },
  { name: "Rosa Iglesias", here: true, note: "Fighting the slugs" },
];
function Allotment() {
  const [people, setPeople] = useState(gardeners);
  useEffect(() => {
    let turn = 0;
    const id = setInterval(() => {
      const who = [2, 1, 2, 3, 1, 3][turn++ % 6];
      setPeople((all) => all.map((p, i) => (i === who ? { ...p, here: !p.here } : p)));
    }, 3600);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="demo-allotment">
      <p>{people.filter((p) => p.here).length} of 9 at the allotment</p>
      <AvatarStack label="At the allotment" people={people} />
    </div>
  );
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const evening = { day: "Yesterday", time: "18:02" };
const overdue: ChatMessage[] = [
  { id: "1", from: "You", text: "Hi Teo, any news on the ladder?", ...evening, status: "read" },
  { id: "2", from: "Teo", text: "Which ladder", ...evening },
  { id: "3", from: "You", text: "The one you borrowed in March", ...evening, status: "read" },
  { id: "4", from: "Teo", text: "Ah", ...evening, time: "18:20" },
  { id: "5", from: "Teo", text: "That ladder", ...evening, time: "18:20" },
  { id: "6", from: "Teo", text: "It's doing really well", ...evening, time: "18:20" },
  { id: "7", from: "You", text: "I can see it from my window", day: "Yesterday", time: "18:21", status: "failed" },
];
const cues: [RegExp, string[]][] = [
  [/window/i, ["That could be anyone's ladder", "It's a very popular shape"]],
  [/photo|picture|proof|show me/i, ["I'd take a photo but the camera is on top of the wardrobe", "And I can't reach it without the ladder"]],
  [/\b(when|today|tonight|tomorrow|date|monday|friday|weekend)\b/i, ["Soon", "I see soon as more of a direction than a date"]],
  [/where/i, ["It's in a good place", "Emotionally, and also my hallway"]],
  [/police|lawyer|court|stole|steal|thief/i, ["Strong words to use on someone with a ladder"]],
  [/buy|price|money|pay|sell/i, ["I could do forty", "To be clear, you'd be paying me"]],
  [/thank|cheers|great|perfect/i, ["Don't thank me yet", "Genuinely, don't"]],
  [/sorry/i, ["No, I'm sorry", "Not enough to walk downstairs, but sorry"]],
  [/^(hi|hello|hey|yo)\b/i, ["Oh hello", "Is this about the ladder"]],
];
const excuses = [
  ["I was about to bring it back", "Then it rained", "In April"],
  ["Quick question", "Do you also own a drill?"],
  ["My sister has it at the moment", "She says it's very stable"],
  ["What if I gave you a stool"],
  ["I've started keeping plants on it", "It would be cruel to move them now"],
  ["Let's not make this about the ladder"],
];
function Neighbour() {
  const [thread, setThread] = useState(overdue);
  const [typing, setTyping] = useState<string>();
  const gone = useRef(false);
  const latest = useRef("");
  const busy = useRef(false);
  const turn = useRef(0);
  const count = useRef(8);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);
  const now = () => ({ day: "Today", time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) });
  const mark = (id: string, status: ChatMessage["status"]) => setThread((all) => all.map((m) => (m.id === id ? { ...m, status } : m)));
  const answer = async () => {
    if (busy.current) return;
    busy.current = true;
    while (latest.current && !gone.current) {
      const text = latest.current;
      latest.current = "";
      await wait(500);
      setThread((all) => all.map((m) => (m.from === "You" && m.status !== "failed" ? { ...m, status: "read" } : m)));
      await wait(500);
      const lines = cues.find(([cue]) => cue.test(text))?.[1] ?? excuses[turn.current++ % excuses.length];
      for (const [i, line] of lines.entries()) {
        setTyping("Teo");
        await wait(800 + line.length * 22);
        if (i === lines.length - 1 && lines.length > 1) {
          setTyping(undefined);
          await wait(700);
          setTyping("Teo");
          await wait(1000);
        }
        if (gone.current) return;
        setTyping(undefined);
        setThread((all) => [...all, { id: String(count.current++), from: "Teo", text: line, ...now() }]);
        await wait(450);
      }
    }
    busy.current = false;
  };
  const deliver = async (id: string, text: string) => {
    await wait(450);
    mark(id, "sent");
    await wait(450);
    mark(id, "delivered");
    latest.current = text;
    answer();
  };
  return (
    <ChatThread
      className="demo-ladder"
      label="Conversation with Teo Marchetti"
      me="You"
      messages={thread}
      typing={typing}
      placeholder="Ask about the ladder"
      header={
        <div className="demo-ladder-head">
          <AvatarFace name="Teo Marchetti" />
          <div>
            <strong>Teo Marchetti</strong>
            <span>Upstairs, has your ladder</span>
          </div>
        </div>
      }
      onSend={(text) => {
        const id = String(count.current++);
        setThread((all) => [...all, { id, from: "You", text, ...now(), status: "sending" }]);
        deliver(id, text);
      }}
      onRetry={(id) => {
        const failed = thread.find((m) => m.id === id)!;
        setThread((all) => [...all.filter((m) => m.id !== id), { ...failed, ...now(), status: "sending" }]);
        deliver(id, failed.text);
      }}
    />
  );
}

const askFor = [
  { label: "Politely say no", text: "Write a polite no to [who] about [what]" },
  { label: "Cook what's left", text: "I have [three things], [minutes] minutes and one clean pan" },
  { label: "Win an argument", text: "Settle it: is [this] better than [that]?" },
  { label: "Lose the wifi", text: "Pretend the wifi went out halfway through this sentence" },
];
function reply({ text, files, mode }: Prompt) {
  const no = text.match(/polite no to (.+) about (.+)/i);
  const pan = text.match(/I have (.+), (.+) minutes/i);
  const duel = text.match(/is (.+) better than (.+?)\?*$/i);
  const said = no
    ? `Dear ${no[1]}, thank you for thinking of me for ${no[2]}. I looked at my diary and it has asked not to be involved. I hope it goes well, and I hope it goes well without me.`
    : pan
      ? `Heat the pan. Add the ${pan[1]}, in order of how much you trust it. Stir for ${pan[2]} minutes, or until it looks deliberate. Serve in the pan, because the pan is the only clean thing you own.`
      : duel
        ? `Yes, ${duel[1]}, narrowly. But whoever you are arguing with has already looked up ${duel[2]}, so I would change the subject while you are ahead.`
        : "There is no model behind this box, only a few answers written in advance. They do arrive one word at a time, though, and you can stop them, which is more than you can say for most people.";
  const file = files.length ? `I can't open ${files[0].name}, but thank you for bringing it. ` : "";
  return `${file}${said}${mode === "careful" ? " I read that twice before sending it." : ""}`;
}
function Assistant() {
  const [answer, setAnswer] = useState<string[]>([]);
  const [stopped, setStopped] = useState(false);
  const run = useRef(0);
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => () => void run.current++, []);
  useEffect(() => {
    view.current!.scrollTop = view.current!.scrollHeight;
  }, [answer]);
  return (
    <div className="demo-ask">
      <div ref={view} className="demo-ask-answer" aria-live="polite">
        {answer.length ? (
          <p>
            {answer.map((word, i) => (
              <span key={`${run.current}-${i}`}>{word} </span>
            ))}
            {stopped && <b>Fine, stopping there.</b>}
          </p>
        ) : (
          <h3>What are we putting off today?</h3>
        )}
      </div>
      <PromptBox
        placeholder="Ask for a small favour"
        suggestions={askFor}
        modes={[
          { value: "quick", label: "Quick", note: "Says the first thing it was given" },
          { value: "careful", label: "Careful", note: "The same, but slower" },
        ]}
        onStop={() => {
          run.current++;
          setStopped(true);
        }}
        onSend={async (prompt) => {
          const mine = ++run.current;
          setStopped(false);
          setAnswer([]);
          await wait(700);
          if (/wifi went out/i.test(prompt.text)) throw new Error("offline");
          for (const word of reply(prompt).split(" ")) {
            if (run.current !== mine) return;
            setAnswer((all) => [...all, word]);
            await wait(prompt.mode === "careful" ? 130 : 65);
          }
        }}
      />
    </div>
  );
}

/** A hummed tune: word, beat it starts on, beats it lasts, semitones above A. */
type Hum = [string, number, number, number][];
const beat = 0.46;
const tune: Hum = [
  ["Dum", 0, 0.9, 3], ["dum", 1, 0.9, 3], ["dee", 2, 0.5, 7], ["dum,", 2.5, 1.6, 10], ["dee", 4.5, 0.5, 12], ["dum", 5, 0.9, 10], ["dum.", 6, 1.5, 7],
  ["Dee", 8, 0.5, 5], ["dee", 8.5, 0.5, 7], ["dum,", 9, 0.9, 5], ["dum", 10, 0.9, 3], ["daaah.", 11, 2.4, 0],
  ["You", 14, 0.45, -2], ["know", 14.5, 0.45, 0], ["the", 15, 0.4, -2], ["one.", 15.5, 1.3, 3],
];
const answerTune: Hum = [["", 0, 0.9, 3], ["", 1, 0.9, 3], ["", 2, 0.5, 7], ["", 2.5, 1.2, 6], ["", 4.4, 0.4, 0], ["", 4.9, 1.4, -5]];
const lasts = (hum: Hum) => (hum.at(-1)![1] + hum.at(-1)![2]) * beat + 0.25;
const loud = (t: number, length: number) => Math.min(1, t / 0.07) * Math.min(1, (length - t) / 0.14) * (0.75 + 0.25 * Math.cos(t * 9));
const peaksOf = (hum: Hum) =>
  Array.from({ length: 84 }, (_, i) => {
    const t = (i / 84) * lasts(hum);
    const note = hum.find(([, at, len]) => t >= at * beat && t < (at + len) * beat);
    return note ? Math.max(0.06, loud(t - note[1] * beat, note[2] * beat) * (0.55 + ((note[3] + 6) % 7) * 0.075)) : 0.03;
  });
/** Nothing is recorded or downloaded. The hum is worked out in the browser on the first press. */
const sung = new Map<Hum, string>();
async function sing(hum: Hum, low: boolean) {
  if (sung.has(hum)) return sung.get(hum)!;
  const rate = 22050;
  const ctx = new OfflineAudioContext(1, Math.ceil(lasts(hum) * rate), rate);
  for (const [, at, len, step] of hum) {
    const [start, end] = [at * beat, (at + len) * beat];
    const pitch = (low ? 110 : 220) * 2 ** (step / 12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.07);
    gain.gain.setValueAtTime(0.13, Math.max(start + 0.08, end - 0.14));
    gain.gain.linearRampToValueAtTime(0, end);
    const soft = ctx.createBiquadFilter();
    soft.frequency.value = low ? 620 : 900;
    const wobble = ctx.createOscillator();
    const depth = ctx.createGain();
    wobble.frequency.value = 5.2;
    depth.gain.value = pitch * 0.007;
    for (const [type, times, level] of [["triangle", 1, 1], ["sine", 2, 0.35], ["sawtooth", 1, 0.16]] as const) {
      const osc = ctx.createOscillator();
      const part = ctx.createGain();
      osc.type = type;
      part.gain.value = level;
      osc.frequency.setValueAtTime(pitch * times * 0.97, start);
      osc.frequency.exponentialRampToValueAtTime(pitch * times, start + 0.07);
      wobble.connect(depth).connect(osc.frequency);
      osc.connect(part).connect(soft);
      osc.start(start);
      osc.stop(end);
    }
    soft.connect(gain).connect(ctx.destination);
    wobble.start(start);
    wobble.stop(end);
  }
  const sound = (await ctx.startRendering()).getChannelData(0);
  const wav = new DataView(new ArrayBuffer(44 + sound.length * 2));
  const tag = (at: number, text: string) => [...text].forEach((c, i) => wav.setUint8(at + i, c.charCodeAt(0)));
  tag(0, "RIFF");
  wav.setUint32(4, 36 + sound.length * 2, true);
  tag(8, "WAVEfmt ");
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true);
  wav.setUint32(24, rate, true);
  wav.setUint32(28, rate * 2, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
  tag(36, "data");
  wav.setUint32(40, sound.length * 2, true);
  sound.forEach((v, i) => wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  sung.set(hum, URL.createObjectURL(new Blob([wav], { type: "audio/wav" })));
  return sung.get(hum)!;
}
const humWords = tune.map(([text, at]) => ({ text, at: at * beat }));
const [tunePeaks, answerPeaks] = [peaksOf(tune), peaksOf(answerTune)];

const post: InboxItem[] = [
  { id: "1", who: "Teo Marchetti", what: "Is still using your ladder", when: "9:12", group: "Today", unread: true },
  { id: "2", who: "Ines Carvalho", what: "Is 400 chairs a typo?", when: "8:47", group: "Today", unread: true },
  { id: "3", who: "Ngozi Eze", what: "Moved the call to never", when: "8:05", group: "Today", unread: true },
  { id: "4", who: "Luca Ferri", what: "Replied to all 212 of us", when: "Mon", group: "Earlier", unread: true },
  { id: "5", who: "Priya Nair", what: "Did the thing you forgot", when: "Sun", group: "Earlier" },
  { id: "6", who: "Yusuf Demir", what: "Wants the projector back", when: "Nov", group: "Earlier" },
].map((item) => ({ ...item, avatar: <AvatarFace name={item.who} /> }));
function Post() {
  const [round, setRound] = useState(0);
  return (
    <InboxList
      key={round}
      items={post}
      empty={
        <>
          <strong>Nobody needs you</strong>
          <button type="button" className="demo-post-more" onClick={() => setRound(round + 1)}>
            Bring them back
          </button>
        </>
      }
    />
  );
}

export const messages: Record<string, (p: DemoProps) => ReactNode> = {
  "chat-thread": () => <Neighbour />,
  "prompt-box": () => <Assistant />,
  "voice-note": () => (
    <div className="demo-hum">
      <VoiceNote label="Voice note from Rosa, humming" src={() => sing(tune, false)} peaks={tunePeaks} duration={lasts(tune)} words={humWords} unplayed />
      <VoiceNote label="Voice note from Luca, humming it wrong" src={() => sing(answerTune, true)} peaks={answerPeaks} duration={lasts(answerTune)} />
    </div>
  ),
  "inbox-list": () => <Post />,
  "avatar-stack": () => <Allotment />,
};
