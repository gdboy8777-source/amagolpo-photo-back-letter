import timing from "../data/timing.json";
import type { Action, CharSpec, Emotion, GestureName, PropKind, RoleSlot, SceneDef, Story } from "../engine/types";
import { STORY_BY_KEY } from "../engine/stories";
import { SCENES } from "../engine/scenes";
import { FPS } from "../engine/consts";
import type { AudioCues } from "../engine/timeline";
import { makeRoom, makeShop, makeWard } from "./sceneIndoor";
import { makeWedding, makeYard } from "./sceneOutdoor";
import * as C from "./cast";

export interface Chunk { id: number; p: number; c: number; text: string; quote: boolean; letter: boolean; s: number; e: number }
export const CHUNKS = timing.chunks as Chunk[];
export const AUDIO_SECONDS: number = timing.duration;

// ─────────────── helpers ───────────────
type X = { emo?: Emotion; emo2?: Emotion; mix?: number; g?: GestureName; gap?: number };
const nar = (id: number): Action => ({ t: "narrate", text: CHUNKS[id].text });
const say = (id: number, who: string, to: string | string[], x: X = {}): Action => ({ t: "say", who, to, text: CHUNKS[id].text, ...x });
const emo = (who: string, e: Emotion): Action => ({ t: "emote", who, emo: e });
const wait = (frames: number): Action => ({ t: "wait", frames });
const par = (...actions: Action[]): Action => ({ t: "par", actions });
const seq = (...actions: Action[]): Action => ({ t: "seq", actions });
const look = (who: string, at: string, dur = 40): Action => ({ t: "look", who, at, dur });
const react = (who: string, kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt", dur = 30): Action => ({ t: "react", who, kind, dur });
const walk = (who: string, to: string | { near: string; gap?: number }): Action => ({ t: "walk", who, to });
const enter = (who: string, from: string, to: string | { near: string; gap?: number }): Action => ({ t: "enter", who, from, to });
const role = (id: string, spec: CharSpec, spot: string, props: PropKind[] = [], hidden = false): RoleSlot => ({ id, pool: [], spec, spot, props, hidden });

export interface ShotDef {
  key: string;
  a: number; // first chunk
  b: number; // last chunk
  scene: SceneDef;
  roles: RoleSlot[];
  beats: Action[];
  memory?: boolean; // flashback grade
  ambience: "yard" | "room" | "ward" | "shop" | "wedding" | "print" | "night";
  title: string;
}

const yardA = makeYard("yard-a", "afternoon");
const yardM = makeYard("yard-m", "morning");
const yardE = makeYard("yard-e", "evening");
const wedding = makeWedding("wedding");
const ward = makeWard("ward");
const shop = makeShop("shop", "grocery");
const print = makeShop("print", "print");
const roomD = makeRoom("room-d");
const roomN = makeRoom("room-n", { night: true });
const roomW = makeRoom("room-w", { night: true, frameOnWall: true });
for (const sc of [yardA, yardM, yardE, wedding, ward, shop, print, roomD, roomN, roomW]) {
  SCENES[sc.id] = sc;
  // extra staging marks shared by the yard / room sets
  if (sc.id.startsWith("yard")) {
    sc.spots.push(
      { id: "pose-J", kind: "stand", x: 790, y: 915, face: 1, why: "ছবির জন্য", roles: ["*"] },
      { id: "pose-N", kind: "stand", x: 985, y: 918, face: 1, why: "ছবির জন্য", roles: ["*"] },
      { id: "pose-H", kind: "stand", x: 1180, y: 915, face: 1, why: "ছবির জন্য", roles: ["*"] },
      { id: "gone-R", kind: "stand", x: 1840, y: 965, face: -1, why: "বাইরে যাচ্ছে", roles: ["*"] },
    );
  }
  if (sc.id.startsWith("room")) {
    sc.spots.push(
      { id: "wall-har", kind: "stand", x: 1520, y: 915, face: -1, why: "দেয়ালে ছবি টাঙাচ্ছে", roles: ["*"] },
      { id: "door-in", kind: "stand", x: 1690, y: 935, face: -1, why: "দরজার ভেতরে", roles: ["*"] },
      { id: "wall-jam", kind: "stand", x: 1330, y: 925, face: 1, why: "দেয়ালের ছবির দিকে", roles: ["*"] },
    );
  }
}

// ─────────────── the 31 shots ───────────────
export const SHOTS: ShotDef[] = [
  { key: "s01", a: 0, b: 1, scene: yardA, ambience: "yard", title: "অনুরোধ",
    roles: [role("jam", C.JAMILA, "jam-L", ["cloth"]), role("har", C.HARUN, "door-step", [], true)],
    beats: [par(nar(0), seq(wait(26), enter("har", "door", { near: "jam", gap: 330 }))), look("har", "jam", 30), say(1, "har", "jam", { emo: "shy", g: "fidget" }), emo("jam", "surprised")] },
  { key: "s02a", a: 2, b: 4, scene: yardA, ambience: "yard", title: "হাসি ও অজুহাত",
    roles: [role("jam", C.JAMILA, "jam-L"), role("har", C.HARUN, "har-R")],
    beats: [par(nar(2), emo("jam", "laugh"), react("jam", "laugh", 36)), par(nar(3), emo("jam", "happy"), seq(wait(50), walk("har", "door-step")), look("jam", "har", 60)), par(nar(4), emo("jam", "forced-smile"), look("jam", "har", 50))] },
  { key: "s02b", a: 5, b: 5, scene: roomD, ambience: "room", title: "ছবির পেছনের কথা",
    roles: [role("jam", C.JAMILA, "bed", ["photo"])],
    beats: [par(nar(5), seq(wait(30), emo("jam", "sad")), seq(wait(120), react("jam", "sigh", 40)))] },
  { key: "s03a", a: 6, b: 9, scene: yardA, ambience: "yard", title: "পরিবার পরিচয়",
    roles: [role("jam", C.JAMILA, "jam-L"), role("har", C.HARUN, "har-R"), role("nipa", C.NIPA, "door-step", [], true)],
    beats: [par(nar(6), emo("jam", "happy")), par(nar(7), look("jam", "har", 40)), par(nar(8), emo("har", "shy"), look("har", "jam", 30)), par(nar(9), enter("nipa", "door", "yard-c"), emo("nipa", "happy"))] },
  { key: "s03b", a: 10, b: 11, scene: shop, ambience: "shop", title: "দোকানে হারুন", memory: false,
    roles: [role("har", C.HARUN, "counter", ["money"])],
    beats: [par(nar(10), { t: "use", who: "har", kind: "count" }), par(nar(11), emo("har", "tired"), look("har", "counter", 60))] },
  { key: "s03c", a: 12, b: 12, scene: yardA, ambience: "yard", title: "অভাবেও ভালো",
    roles: [role("jam", C.JAMILA, "pose-J"), role("har", C.HARUN, "pose-H"), role("nipa", C.NIPA_KID_FROCK, "pose-N")],
    beats: [par(nar(12), emo("jam", "happy"), emo("har", "happy"), emo("nipa", "joy"), seq(wait(60), react("jam", "nod", 30)))] },
  { key: "s04", a: 13, b: 22, scene: wedding, ambience: "wedding", memory: true, title: "বিয়ের দিন",
    roles: [role("jam", C.JAMILA_WED, "bride"), role("har", C.HARUN_WED, "groom"), role("photog", C.PHOTOGRAPHER, "photog", ["camera"])],
    beats: [par(nar(13), emo("jam", "shy"), emo("har", "nervous")), par(nar(14), look("jam", "har", 40)), par(nar(15), walk("photog", "photog-near")), nar(16), say(17, "photog", ["har", "jam"], { emo: "happy", g: "beckon" }), par(nar(18), emo("har", "embarrassed"), look("har", "photog", 30)), say(19, "har", "photog", { emo: "embarrassed", g: "shrug" }), par(nar(20), emo("jam", "shy")), par(nar(21), look("jam", "har", 50)), par(nar(22), emo("jam", "disappointed"), react("jam", "sigh", 40))] },
  { key: "s05", a: 23, b: 27, scene: yardM, ambience: "yard", memory: true, title: "প্রথম অনুরোধ",
    roles: [role("jam", C.JAMILA_YOUNG, "jam-L"), role("har", C.HARUN_YOUNG, "har-R")],
    beats: [par(nar(23), walk("har", "yard-c")), say(24, "jam", "har", { emo: "happy", g: "open" }), nar(25), say(26, "har", "jam", { emo: "laugh", g: "shrug" }), par(nar(27), emo("jam", "disappointed"), react("jam", "sigh", 40))] },
  { key: "s06", a: 28, b: 32, scene: ward, ambience: "ward", memory: true, title: "হাসপাতালে",
    roles: [role("jam", C.JAMILA_YOUNG, "bedside", ["baby"]), role("har", C.HARUN_YOUNG, "stand-R")],
    beats: [par(nar(28), seq(wait(20), walk("har", { near: "jam", gap: 170 }), { t: "give", from: "jam", to: "har", prop: "baby" })), say(29, "jam", "har", { emo: "happy", g: "open" }), nar(30), say(31, "har", "jam", { emo: "tired", g: "shrug" }), par(nar(32), walk("har", "door-R"), seq(wait(30), emo("jam", "sad"), look("jam", "har", 70)))] },
  { key: "s07", a: 33, b: 34, scene: yardM, ambience: "yard", memory: true, title: "স্কুলে ভর্তি",
    roles: [role("jam", C.JAMILA, "pose-J"), role("nipa", C.NIPA_KID, "pose-N"), role("har", C.HARUN, "mid-pair-2")],
    beats: [par(nar(33), emo("jam", "happy"), emo("nipa", "joy"), look("jam", "har", 50)), par(nar(34), emo("har", "tired"), walk("har", "gone-R"), seq(wait(30), emo("jam", "disappointed")))] },
  { key: "s08a", a: 35, b: 37, scene: yardA, ambience: "yard", memory: true, title: "মা-মেয়ের ছবি",
    roles: [role("jam", C.JAMILA_FEST, "pose-J", ["phone"]), role("nipa", C.NIPA_KID_FROCK, "pose-N")],
    beats: [par(nar(35), emo("jam", "happy"), emo("nipa", "joy")), par(nar(36), emo("jam", "joy"), react("nipa", "laugh", 40)), par(nar(37), walk("nipa", "pose-H"), emo("jam", "happy"))] },
  { key: "s08b", a: 38, b: 38, scene: roomD, ambience: "room", memory: true, title: "একটাও ভালো ছবি নেই",
    roles: [role("jam", C.JAMILA, "bed", ["photo"])],
    beats: [par(nar(38), emo("jam", "sad"), seq(wait(90), react("jam", "sigh", 40)))] },
  { key: "s09", a: 39, b: 43, scene: yardA, ambience: "yard", title: "রওশন আপার প্রশ্ন",
    roles: [role("roush", C.ROUSHAN, "far-L", ["bag"]), role("jam", C.JAMILA, "mid-pair-2", ["photo"])],
    beats: [par(nar(39), walk("roush", { near: "jam", gap: 420 })), say(40, "roush", "jam", { emo: "suspicious", g: "explain" }), nar(41), say(42, "jam", "roush", { emo: "forced-smile", g: "shrug" }), par(nar(43), emo("jam", "sad"), react("jam", "sigh", 40))] },
  { key: "s10", a: 44, b: 54, scene: roomN, ambience: "night", title: "রাতের প্রশ্ন",
    roles: [role("jam", C.JAMILA, "bed"), role("har", C.HARUN, "door-in", [], true)],
    beats: [par(nar(44), emo("jam", "worried")), par(nar(45), emo("jam", "sad")), par(nar(46), emo("jam", "sad"), react("jam", "sigh", 40)), par(nar(47), enter("har", "door", "har-R"), look("jam", "har", 60)), nar(48), say(49, "har", "jam", { emo: "irritated", g: "open" }), say(50, "har", "jam", { emo: "grumpy", g: "explain" }), nar(51), say(52, "jam", "har", { emo: "sad", g: "chest" }), say(53, "jam", "har", { emo: "sad", g: "open" }), par(nar(54), emo("har", "embarrassed"), react("har", "sigh", 40))] },
  { key: "s11", a: 55, b: 56, scene: yardA, ambience: "yard", title: "আর চাইত না",
    roles: [role("jam", C.JAMILA, "jam-L", ["cloth"]), role("har", C.HARUN, "door-step", [], true)],
    beats: [par(nar(55), emo("jam", "tired"), seq(wait(30), enter("har", "door", "door-step"), look("har", "jam", 80))), par(nar(56), emo("jam", "neutral"), look("jam", "fence", 60), seq(wait(60), walk("har", "gone-R")))] },
  { key: "s12", a: 57, b: 59, scene: yardA, ambience: "yard", title: "নিপার প্রস্তাব",
    roles: [role("jam", C.JAMILA, "jam-L"), role("nipa", C.NIPA, "door-step", ["phone"], true)],
    beats: [par(seq(nar(57), nar(58)), enter("nipa", "door", "yard-c"), emo("jam", "happy"), seq(wait(60), look("jam", "nipa", 50))), say(59, "nipa", "jam", { emo: "happy", g: "beckon" })] },
  { key: "s13", a: 60, b: 69, scene: yardA, ambience: "yard", title: "কথা দেওয়া",
    roles: [role("jam", C.JAMILA, "jam-L"), role("nipa", C.NIPA, "nipa-R", ["phone"]), role("har", C.HARUN, "door-step", [], true)],
    beats: [par(seq(nar(60), nar(61), nar(62)), emo("jam", "neutral"), seq(wait(14), enter("har", "door", "yard-c")), seq(wait(80), emo("har", "tired"))), say(63, "har", ["nipa", "jam"], { emo: "tired", g: "shrug" }), par(nar(64), emo("nipa", "disappointed")), say(65, "nipa", "har", { emo: "disappointed", g: "explain" }), say(66, "nipa", "har", { emo: "sad", g: "open" }), par(nar(67), look("har", "nipa", 60), emo("har", "worried")), nar(68), say(69, "har", "nipa", { emo: "shy", g: "chest" })] },
  { key: "s14", a: 70, b: 77, scene: roomN, ambience: "night", title: "পুরনো ব্যাগ",
    roles: [role("jam", C.JAMILA, "kitchen"), role("har", C.HARUN, "mat-sit", ["bag", "diary"])],
    beats: [par(nar(70), emo("jam", "tired")), par(nar(71), look("jam", "har", 60)), par(nar(72), emo("har", "nervous")), par(nar(73), emo("jam", "suspicious")), say(74, "jam", "har", { emo: "suspicious", g: "open" }), par(nar(75), emo("har", "shy"), look("har", "jam", 30)), say(76, "har", "jam", { emo: "shy", g: "chest" }), par(nar(77), emo("jam", "neutral"), look("jam", "har", 60))] },
  { key: "s15", a: 78, b: 81, scene: yardM, ambience: "yard", title: "আঠারো বছর",
    roles: [role("jam", C.JAMILA, "jam-L"), role("har", C.HARUN, "door-step")],
    beats: [par(nar(78), emo("jam", "happy"), react("jam", "nod", 30)), par(nar(79), walk("har", "yard-c")), say(80, "har", "jam", { emo: "shy", g: "adjust" }), par(nar(81), emo("jam", "worried"), walk("har", "gone-R"), look("jam", "har", 70))] },
  { key: "s16", a: 82, b: 92, scene: yardE, ambience: "yard", title: "নতুন পাঞ্জাবি",
    roles: [role("jam", C.JAMILA, "jam-L"), role("har", C.HARUN, "gone-R", ["packet", "cloth"], true)],
    beats: [par(seq(nar(82), nar(83), nar(84)), enter("har", "right", "yard-c"), seq(wait(40), look("jam", "har", 50), emo("jam", "happy"))), par(nar(85), emo("jam", "happy"), walk("har", { near: "jam", gap: 400 })), say(86, "jam", "har", { emo: "happy", g: "open" }), nar(87), say(88, "har", "jam", { emo: "shy", g: "adjust" }), par(nar(89), look("har", "jam", 40)), say(90, "har", "jam", { emo: "nervous", g: "open" }), say(91, "har", "jam", { emo: "shy", g: "open" }), par(nar(92), emo("jam", "disbelief"), react("jam", "gasp", 30))] },
  { key: "s17", a: 93, b: 98, scene: yardA, ambience: "yard", title: "ছবির প্রস্তুতি",
    roles: [role("jam", C.JAMILA_FEST, "pose-J"), role("har", C.HARUN_NEW, "yard-c"), role("nipa", C.NIPA, "door-step", ["phone"], true)],
    beats: [par(nar(93), enter("nipa", "door", "nipa-R"), look("jam", "nipa", 40)), par(nar(94), walk("har", { near: "jam", gap: 195 })), par(nar(95), emo("jam", "shy"), walk("jam", "far-L"), look("har", "jam", 60)), nar(96), say(97, "har", "jam", { emo: "shy", g: "open" }), par(nar(98), emo("jam", "happy"), walk("jam", { near: "har", gap: 195 }), emo("har", "happy"))] },
  { key: "s18", a: 99, b: 103, scene: yardA, ambience: "yard", title: "ছবি তোলা",
    roles: [role("jam", C.JAMILA_FEST, "pose-J"), role("har", C.HARUN_NEW, "pose-N"), role("nipa", C.NIPA, "nipa-R", ["phone"])],
    beats: [par(nar(99), emo("jam", "shy"), emo("har", "nervous")), par(nar(100), emo("jam", "joy"), emo("har", "happy"), react("jam", "laugh", 40)), par(nar(101), look("har", "jam", 80), emo("har", "happy"), emo("jam", "happy")), nar(102), say(103, "har", "jam", { emo: "happy", g: "open" })] },
  { key: "s19a", a: 104, b: 104, scene: print, ambience: "print", title: "ছবি ছাপা",
    roles: [role("har", C.HARUN, "har", ["money"]), role("keeper", C.KEEPER, "keeper", ["envelope"])],
    beats: [par(nar(104), seq(wait(30), { t: "give", from: "keeper", to: "har", prop: "envelope" }), seq(wait(60), { t: "give", from: "har", to: "keeper", prop: "money" }))] },
  { key: "s19b", a: 105, b: 109, scene: roomN, ambience: "night", title: "পেছনে লেখা",
    roles: [role("jam", C.JAMILA, "jam-L"), role("har", C.HARUN, "door-in", ["notebook", "pen"], true)],
    beats: [par(nar(105), enter("har", "door", "mat-sit"), look("jam", "har", 60)), par(nar(106), { t: "write", who: "har", dur: 120 }, look("jam", "har", 90), emo("jam", "worried")), par(nar(107), { t: "give", from: "har", to: "jam", prop: "notebook" }), say(108, "har", "jam", { emo: "shy", g: "open" }), par(nar(109), emo("jam", "nervous"), look("jam", "har", 30))] },
  { key: "s21a", a: 110, b: 111, scene: wedding, ambience: "wedding", memory: true, title: "চিঠি — বিয়ের লজ্জা",
    roles: [role("jam", C.JAMILA_WED, "bride"), role("har", C.HARUN_WED, "groom")],
    beats: [par(nar(110), emo("har", "embarrassed"), look("jam", "har", 80)), par(nar(111), emo("har", "embarrassed"), emo("jam", "shy"), react("har", "sigh", 30))] },
  { key: "s23", a: 122, b: 128, scene: roomN, ambience: "night", title: "কান্না",
    roles: [role("jam", C.JAMILA, "bed", ["notebook"]), role("har", C.HARUN, "har-R")],
    beats: [par(nar(122), emo("jam", "sad"), react("jam", "sigh", 40)), par(nar(123), look("har", "jam", 40), emo("har", "worried"), walk("har", { near: "jam", gap: 270 })), say(124, "har", "jam", { emo: "worried", g: "open" }), nar(125), say(126, "jam", "har", { emo: "sad", emo2: "restrained-anger", mix: 0.35, g: "open" }), par(nar(127), emo("har", "sad"), react("har", "nod", 40)), say(128, "har", "jam", { emo: "sad", g: "chest" })] },
  { key: "s25", a: 129, b: 133, scene: roomN, ambience: "night", title: "ভুল বোঝাবুঝি ভাঙা",
    roles: [role("jam", C.JAMILA, "jam-L", ["notebook"]), role("har", C.HARUN, "har-R")],
    beats: [par(nar(129), emo("jam", "sad")), nar(130), say(131, "jam", "har", { emo: "sad", emo2: "relieved", mix: 0.3, g: "chest" }), par(nar(132), walk("har", { near: "jam", gap: 175 }), look("har", "jam", 40)), say(133, "har", "jam", { emo: "sad", g: "open" })] },
  { key: "s28", a: 134, b: 137, scene: roomW, ambience: "night", title: "দেয়ালে ছবি",
    roles: [role("har", C.HARUN, "har-R", ["frame"]), role("jam", C.JAMILA, "mat-c"), role("nipa", C.NIPA, "door-in", [], true)],
    beats: [par(nar(134), walk("har", "wall-har"), look("jam", "har", 90)), par(nar(135), { t: "put", who: "har", prop: "frame", at: "wall" }, enter("nipa", "door", "door-in"), emo("jam", "happy")), say(136, "nipa", ["har", "jam"], { emo: "joy", g: "open" }), par(nar(137), emo("jam", "laugh"), emo("har", "happy"), emo("nipa", "laugh"), react("jam", "laugh", 40))] },
  { key: "s29a", a: 138, b: 140, scene: yardA, ambience: "yard", title: "গত ঈদ",
    roles: [role("jam", C.JAMILA_FEST, "pose-J"), role("nipa", C.NIPA_FEST, "pose-N", ["phone"]), role("har", C.HARUN_NEW, "pose-H")],
    beats: [par(nar(138), emo("har", "neutral"), look("har", "nipa", 80)), par(nar(139), emo("jam", "happy"), look("har", "jam", 60), emo("har", "shy")), par(nar(140), emo("jam", "joy"), emo("nipa", "joy"), emo("har", "happy"))] },
  { key: "s29b", a: 141, b: 145, scene: roomW, ambience: "night", title: "ছবির ভেতরের কথা",
    roles: [role("jam", C.JAMILA, "wall-jam")],
    beats: [par(nar(141), look("jam", "wall", 90), emo("jam", "happy")), par(nar(142), emo("jam", "happy")), par(nar(143), emo("jam", "sad"), look("jam", "wall", 200), react("jam", "sigh", 40)), par(nar(144), emo("jam", "worried")), par(nar(145), emo("jam", "neutral"), look("jam", "wall", 100))] },
  { key: "s29c", a: 146, b: 147, scene: roomW, ambience: "night", title: "শেষ ছবি",
    roles: [role("har", C.HARUN, "jam-L"), role("jam", C.JAMILA, "mat-c"), role("nipa", C.NIPA, "wall-jam")],
    beats: [par(nar(146), emo("jam", "happy"), emo("har", "shy"), emo("nipa", "happy"), look("jam", "har", 80)), par(nar(147), emo("jam", "relieved"), look("har", "jam", 60), look("nipa", "wall", 60))] },
];

// ─────────────── timeline placement (audio is the master) ───────────────
const toF = (s: number) => Math.round(s * FPS);
export interface Placed extends ShotDef { f0: number; f1: number; audio: AudioCues; story: Story }
export const LETTER: { a: number; b: number } = { a: 112, b: 121 };
export const LETTER_START_F = toF(CHUNKS[LETTER.a].s) - 14;
export const LETTER_END_F = toF(CHUNKS[LETTER.b].e) + 14;
export const END_PAD_F = 80;
export const TOTAL_FRAMES = toF(AUDIO_SECONDS) + END_PAD_F;

export const PLACED: Placed[] = (() => {
  // narration-driven shot windows. The close-up letter (chunks 112-121) is an overlay layer, not an engine shot.
  const out: Placed[] = [];
  SHOTS.forEach((s, i) => {
    const prevEnd = i === 0 ? 0 : toF(CHUNKS[SHOTS[i - 1].b].e);
    const start = toF(CHUNKS[s.a].s);
    const f0 = i === 0 ? 0 : s.a === LETTER.b + 1 ? LETTER_END_F : Math.round(prevEnd + Math.max(0, start - prevEnd) * 0.55);
    const next = SHOTS[i + 1];
    const f1 = next ? (next.a === LETTER.b + 1 ? LETTER_END_F : (() => { const e = toF(CHUNKS[s.b].e), st = toF(CHUNKS[next.a].s); return Math.round(e + Math.max(0, st - e) * 0.55); })()) : TOTAL_FRAMES;
    const cues: AudioCues["cues"] = [];
    // every nar/say in beats consumes cues in order – chunks in [a..b]
    for (let c = s.a; c <= s.b; c++) cues.push({ start: toF(CHUNKS[c].s) - f0, end: Math.max(toF(CHUNKS[c].s) - f0 + 8, toF(CHUNKS[c].e) - f0 - 1) });
    const key = s.key;
    const story: Story = { key, title: s.title, en: s.key, scene: s.scene.id, logline: "", roles: s.roles, beats: s.beats };
    STORY_BY_KEY[key] = story;
    out.push({ ...s, f0, f1: s.b === LETTER.a - 1 ? LETTER_START_F : f1, audio: { cues, durationFrames: 0 }, story });
  });
  // fix durations
  out.forEach((p) => (p.audio.durationFrames = p.f1 - p.f0));
  return out;
})();
