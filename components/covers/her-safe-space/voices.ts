/**
 * The story the HerSafeSpace cover tells, as a function of time. The same
 * question reaches Kemi, the app's assistant, in every language it speaks.
 * Then the answer comes, and with it the morning.
 *
 * The question and answer are from the app's own store screenshot; the
 * languages are the ones in language_selector.dart.
 */
export const voices = [
  {
    language: "English",
    says: "Someone is sharing my private photos.",
    asks: "What can I do?",
    lasts: 2.3,
  },
  {
    language: "Pidgin",
    says: "Person dey share my private photos.",
    asks: "Wetin I fit do?",
    lasts: 1.3,
  },
  {
    language: "French",
    says: "Quelqu’un partage mes photos privées.",
    asks: "Que puis-je faire ?",
    lasts: 1.2,
  },
  {
    language: "Yoruba",
    says: "Ẹnìkan ń pín àwọn àwòrán ìkọ̀kọ̀ mi.",
    asks: "Kí ni mo lè ṣe?",
    lasts: 1.1,
  },
  {
    language: "Igbo",
    says: "Mmadụ na-ekesa foto nzuzo m.",
    asks: "Gịnị ka m ga-eme?",
    lasts: 1,
  },
  {
    language: "Hausa",
    says: "Wani yana yaɗa hotunana na sirri.",
    asks: "Me zan iya yi?",
    lasts: 0.95,
  },
  {
    language: "Swahili",
    says: "Kuna mtu anasambaza picha zangu za faragha.",
    asks: "Nifanye nini?",
    lasts: 1.1,
  },
];

export const answer = "I’m really sorry to hear that you’re experiencing this.";
export const steps = [
  "Document everything",
  "Report the content",
  "Reach out for support",
];

/** Seconds one language takes to sweep over the last. */
const SWEEP = 0.6;

const starts = voices.map((_, i) =>
  voices.slice(0, i).reduce((sum, { lasts }) => sum + lasts, 0),
);
const DAWN_AT = voices.reduce((sum, { lasts }) => sum + lasts, 0);
const ANSWER_AT = DAWN_AT + 0.95;
const NIGHT_AT = ANSWER_AT + 5;
export const LOOP = NIGHT_AT + 1.15;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** 0 to 1 between two seconds, easing at both ends. */
const span = (t: number, from: number, to: number) => {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
};

export function voicesAt(t: number) {
  const voice = Math.max(0, starts.filter((start) => t >= start).length - 1);
  return {
    voice,
    /** False from the moment the answer starts to arrive. */
    asking: t < DAWN_AT + 0.5,
    /** How far it has swept over the one before. */
    sweep: clamp((t - starts[voice]!) / SWEEP),
    /** The light swelling behind the letters, just before it breaks. */
    surge: span(t, DAWN_AT - 0.7, DAWN_AT + 0.5),
    /** 0 at night, 1 once the light has reached every corner. */
    dawn: span(t, DAWN_AT, DAWN_AT + 1.7) * (1 - span(t, NIGHT_AT + 0.05, LOOP)),
    /** The question, gone by the time night falls again. */
    asked: 1 - span(t, DAWN_AT + 0.35, DAWN_AT + 1),
    /** For text that sits on the light rather than in it. */
    day: span(t, DAWN_AT + 0.3, DAWN_AT + 0.9) *
      (1 - span(t, NIGHT_AT + 0.4, NIGHT_AT + 0.85)),
    answered: t >= ANSWER_AT && t < NIGHT_AT,
  };
}
