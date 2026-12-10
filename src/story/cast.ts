import type { CharSpec } from "../engine/types";
import { shade } from "../engine/math";

const base = (id: string, name: string, o: Partial<CharSpec> & Pick<CharSpec, "age" | "gender" | "outfit" | "top" | "hair">): CharSpec => ({
  id,
  name,
  archetype: id,
  archetypeLabel: name,
  tags: [],
  build: "mid",
  scale: 1,
  skin: "#c58a5c",
  hairColor: "#241a22",
  beard: "none",
  beardColor: "#241a22",
  glasses: false,
  wrinkles: false,
  topLight: shade(o.top, 38),
  bottom: "#3a3a3f",
  accent: "#d9503f",
  footwear: "sandal",
  gamchha: false,
  backpack: false,
  color: "#a14f63",
  ...o,
});

// ── present-day Jamila (≈39): teal cotton sari with a small terracotta print + cream border, hair in a low bun
export const JAMILA = base("jam", "জামিলা", { age: "adult", gender: "f", build: "mid", scale: 0.98, skin: "#c98f60", hair: "bun", hairColor: "#1f1620", outfit: "saree", top: "#2f7f7a", bottom: "#2f7f7a", accent: "#c0603f", color: "#2f7f7a" });
// anniversary / Eid: cleaner, richer sari – deeper teal with maroon border
export const JAMILA_FEST = base("jam", "জামিলা", { ...JAMILA, top: "#1f6a73", topLight: shade("#1f6a73", 38), bottom: "#1f6a73", accent: "#a02a3c" });
// ── Harun (≈42): faded olive shirt, blue-brown checked lungi, tired eyes, small moustache, a little grey
export const HARUN = base("har", "হারুন", { age: "adult", gender: "m", build: "slim", scale: 1.03, skin: "#9d6a45", hair: "short", hairColor: "#2a2024", beard: "moustache", beardColor: "#2a2024", wrinkles: true, outfit: "lungi-shirt", top: "#7e8a4e", bottom: "#4a5f86", accent: "#8a5a38", color: "#a14f63" });
// anniversary pose: new cream-mustard panjabi, clean dark lungi
export const HARUN_NEW = base("har", "হারুন", { ...HARUN, outfit: "panjabi", top: "#efd9a0", topLight: shade("#efd9a0", 30), bottom: "#3a3340", accent: "#e3a83b" });
// ── wedding-day flashback (≈21 / ≈24)
export const JAMILA_WED = base("jam", "জামিলা", { age: "adult", gender: "f", scale: 0.95, skin: "#cc9264", hair: "ghomta", hairColor: "#1f1620", outfit: "saree", top: "#8c1f2e", bottom: "#8c1f2e", accent: "#e0b95a", color: "#8c1f2e" });
export const HARUN_WED = base("har", "হারুন", { age: "adult", gender: "m", build: "slim", scale: 1.02, skin: "#a06c46", hair: "short", hairColor: "#17121a", outfit: "panjabi", top: "#e6dcc0", bottom: "#e6dcc0", accent: "#9b8a62", footwear: "sandal", color: "#a14f63" });
// months after the wedding: young couple in everyday clothes
export const JAMILA_YOUNG = base("jam", "জামিলা", { age: "adult", gender: "f", scale: 0.95, skin: "#cc9264", hair: "bun", hairColor: "#1f1620", outfit: "saree", top: "#b5683f", bottom: "#b5683f", accent: "#e3a83b", color: "#b5683f" });
export const HARUN_YOUNG = base("har", "হারুন", { age: "adult", gender: "m", build: "slim", scale: 1.02, skin: "#a06c46", hair: "short", hairColor: "#17121a", outfit: "lungi-shirt", top: "#c4b27c", bottom: "#4a5f86", accent: "#8a5a38", color: "#a14f63" });
// ── Nipa
export const NIPA = base("nipa", "নিপা", { age: "teen", gender: "f", build: "slim", scale: 0.95, skin: "#c28a5d", hair: "long", hairColor: "#1f1620", outfit: "salwar", top: "#e3a83b", bottom: "#2f7f7a", accent: "#fff3df", backpack: true, color: "#e3a83b" });
export const NIPA_FEST = base("nipa", "নিপা", { ...NIPA, top: "#d9503f", topLight: shade("#d9503f", 38), bottom: "#e8d9b0", accent: "#fbf1de", backpack: false });
export const NIPA_KID = base("nipa", "নিপা", { age: "child", gender: "f", build: "slim", scale: 0.72, skin: "#c28a5d", hair: "twin", hairColor: "#1f1620", outfit: "uniform-girl", top: "#f4efe2", bottom: "#3a4a78", accent: "#e3a83b", ribbon: "#e3a83b", backpack: true, footwear: "shoes", color: "#e3a83b" });
export const NIPA_KID_FROCK = base("nipa", "নিপা", { ...NIPA_KID, outfit: "frock", top: "#d9503f", topLight: shade("#d9503f", 38), backpack: false, footwear: "sandal" });
// ── Roushan Apa, the neighbour
export const ROUSHAN = base("roushan", "রওশন আপা", { age: "adult", gender: "f", build: "stocky", scale: 1.0, skin: "#b98355", hair: "bun", hairColor: "#2a2024", wrinkles: true, outfit: "saree", top: "#a5562f", bottom: "#a5562f", accent: "#4f8a4a", color: "#a5562f" });
// ── wedding photographer
export const PHOTOGRAPHER = base("photog", "ফটোগ্রাফার", { age: "adult", gender: "m", build: "mid", scale: 1.0, skin: "#b0774e", hair: "short", hairColor: "#1f1a20", beard: "stubble", beardColor: "#2a2024", outfit: "shirt-pant", top: "#6f8aa0", bottom: "#2e2e36", footwear: "shoes", color: "#3b6ea5" });
// ── print-shop keeper
export const KEEPER = base("keeper", "দোকানি", { age: "adult", gender: "m", build: "stocky", scale: 1.0, skin: "#a97650", hair: "bald", beard: "moustache", beardColor: "#2a2024", glasses: true, outfit: "lungi-shirt", top: "#7a9aa8", bottom: "#6a4a3a", color: "#2f7f7a" });
