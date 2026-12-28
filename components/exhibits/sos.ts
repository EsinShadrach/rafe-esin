/**
 * What HerSafeSpace's SOS does on three kinds of connection, as a list of
 * moments. Follows the app: one ID per alert, a retry every 0.8 s for up to
 * 10 s, then a pre-filled text message. Waits are shortened here.
 */
export type Place = "phone" | "server" | "contacts";

export type Hop = {
  from: Place;
  to: Place;
  /** How far it gets before it's lost, 0-1. Arrives if unset. */
  lost?: number;
  kind: "alert" | "reply" | "text";
};

export type Moment = {
  at: number;
  /** The line under the picture. */
  say?: string;
  hop?: Hop;
  phone?: "sending" | "waiting" | "sent" | "message";
  server?: "idle" | "working" | "seen" | "unreachable";
  /** How many contacts have their text. */
  reached?: number;
  tries?: number;
};

export const signals = [
  {
    label: "Good signal",
    moments: [
      { at: 0, phone: "sending", server: "idle", reached: 0, tries: 1, say: "She presses SOS. The app gives this alert one ID." },
      { at: 0.7, hop: { from: "phone", to: "server", kind: "alert" } },
      { at: 1.6, server: "working", say: "The server hasn't seen this ID, so it texts her contacts." },
      { at: 1.8, hop: { from: "server", to: "contacts", kind: "text" } },
      { at: 2.0, hop: { from: "server", to: "phone", kind: "reply" } },
      { at: 2.7, reached: 1 },
      { at: 2.9, phone: "sent", reached: 2 },
      { at: 3.2, reached: 3 },
      { at: 3.9, say: "The app follows each text until it has been delivered." },
    ],
    end: 7.5,
  },
  {
    label: "Reply gets lost",
    moments: [
      { at: 0, phone: "sending", server: "idle", reached: 0, tries: 1, say: "She presses SOS. The app gives this alert one ID." },
      { at: 0.7, hop: { from: "phone", to: "server", kind: "alert" } },
      { at: 1.6, server: "working", say: "The texts go out, but the reply never makes it back." },
      { at: 1.8, hop: { from: "server", to: "contacts", kind: "text" } },
      { at: 2.0, hop: { from: "server", to: "phone", kind: "reply", lost: 0.55 } },
      { at: 2.7, reached: 1 },
      { at: 2.9, reached: 2 },
      { at: 3.2, reached: 3 },
      { at: 4.0, phone: "waiting", say: "The app can't tell what happened. It asks again, with the same ID." },
      { at: 5.2, phone: "sending", tries: 2, hop: { from: "phone", to: "server", kind: "alert" } },
      { at: 6.1, server: "seen", say: "The server has seen this ID, so it sends nothing twice." },
      { at: 6.5, hop: { from: "server", to: "phone", kind: "reply" } },
      { at: 7.4, phone: "sent", say: "Two tries, and one text each." },
    ],
    end: 11,
  },
  {
    label: "No internet",
    moments: [
      { at: 0, phone: "sending", server: "unreachable", reached: 0, tries: 1, say: "She presses SOS with no internet." },
      { at: 0.6, hop: { from: "phone", to: "server", kind: "alert", lost: 0.5 } },
      { at: 1.5, tries: 2, hop: { from: "phone", to: "server", kind: "alert", lost: 0.42 }, say: "The app keeps trying, for up to ten seconds." },
      { at: 2.4, tries: 3, hop: { from: "phone", to: "server", kind: "alert", lost: 0.56 } },
      { at: 3.3, tries: 4, hop: { from: "phone", to: "server", kind: "alert", lost: 0.36 } },
      { at: 4.4, phone: "message", say: "Then it opens a text with her location already in it. She taps send." },
      { at: 6.4, phone: "sent", hop: { from: "phone", to: "contacts", kind: "text" }, say: "A text only needs phone signal." },
      { at: 7.7, reached: 1 },
      { at: 7.9, reached: 2 },
      { at: 8.1, reached: 3 },
    ],
    end: 11.5,
  },
] satisfies { label: string; moments: Moment[]; end: number }[];
