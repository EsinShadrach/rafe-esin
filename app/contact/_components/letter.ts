export type Topic = "role" | "build" | "hello";

export type Letter = {
  topic: Topic;
  name: string;
  company: string;
  role: string;
  building: string;
  more: string;
};

export const EMAIL = "rafeesin@gmail.com";

export const topics: { topic: Topic; label: string; hint: string }[] = [
  {
    topic: "role",
    label: "A full-time role",
    hint: "What the team is building, and where I'd fit in…",
  },
  {
    topic: "build",
    label: "Something to build",
    hint: "What it does, and who it's for…",
  },
  { topic: "hello", label: "Just hello", hint: "Say anything…" },
];

/** The email, with a line left out wherever its blank was left empty. */
export function compose(letter: Letter) {
  const name = letter.name.trim();
  const company = letter.company.trim();
  const role = letter.topic === "role" ? letter.role.trim() : "";
  const building = letter.topic === "build" ? letter.building.trim() : "";

  const who = name
    ? `I'm ${name}${company ? ` from ${company}` : ""}.`
    : company
      ? `I'm writing from ${company}.`
      : "";
  const what = role
    ? `The role is ${role}.`
    : building
      ? `I'm building ${building}.`
      : "";

  const subject = {
    role: `${role || "A full-time role"}${company ? ` at ${company}` : ""}`,
    build: building ? `Building ${building}` : "Something to build",
    hello: name ? `Hello from ${name}` : "Hello",
  }[letter.topic];

  const body = [
    "Hi Shadrach,",
    [who, what].filter(Boolean).join(" "),
    letter.more.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");

  const q = encodeURIComponent;
  return {
    subject,
    body,
    // Mail apps want both characters of a line break.
    mail: `mailto:${EMAIL}?subject=${q(subject)}&body=${q(body.replace(/\n/g, "\r\n"))}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${q(EMAIL)}&su=${q(subject)}&body=${q(body)}`,
  };
}
