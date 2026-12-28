/**
 * My GitHub contributions by month, read from GitHub on 28 December 2026. The
 * projects on this site are counted from their repositories: merges left out,
 * each commit once however many clones hold it. "Everything else" is the rest
 * of GitHub's number, so it includes pull requests and reviews. Colours pass
 * for colour-blind readers in this order, on ink.
 */
export const groups = [
  { name: "PuntrrAI", href: "/projects/puntrr", color: "#3987e5" },
  { name: "Pantech & Orbits", href: "/projects/pantech", color: "#199e70" },
  { name: "Six more projects", href: "/projects", color: "#d95926" },
  {
    name: "Everything else",
    href: "https://github.com/EsinShadrach",
    color: "#b9b7b1",
  },
];

/** One row a month from March 2022, one number per group. */
export const months = [
  [0, 0, 0, 3], // 2022-03
  [0, 0, 0, 0], // 2022-04
  [0, 0, 0, 0], // 2022-05
  [0, 0, 0, 0], // 2022-06
  [0, 0, 0, 17], // 2022-07
  [0, 0, 0, 30], // 2022-08
  [0, 0, 0, 2], // 2022-09
  [0, 0, 0, 39], // 2022-10
  [0, 0, 0, 43], // 2022-11
  [0, 0, 0, 26], // 2022-12
  [0, 0, 0, 57], // 2023-01
  [0, 0, 0, 29], // 2023-02
  [0, 0, 0, 47], // 2023-03
  [0, 0, 0, 49], // 2023-04
  [0, 0, 0, 67], // 2023-05
  [0, 0, 0, 156], // 2023-06
  [0, 0, 0, 459], // 2023-07
  [0, 0, 0, 315], // 2023-08
  [0, 0, 0, 168], // 2023-09
  [0, 0, 0, 80], // 2023-10
  [0, 0, 0, 111], // 2023-11
  [0, 0, 0, 112], // 2023-12
  [0, 0, 0, 361], // 2024-01
  [0, 0, 0, 484], // 2024-02
  [0, 0, 0, 294], // 2024-03
  [0, 0, 0, 326], // 2024-04
  [0, 0, 13, 383], // 2024-05
  [0, 0, 99, 297], // 2024-06
  [0, 0, 44, 140], // 2024-07
  [0, 0, 84, 257], // 2024-08
  [0, 0, 98, 497], // 2024-09
  [0, 0, 53, 162], // 2024-10
  [0, 0, 85, 162], // 2024-11
  [9, 0, 24, 132], // 2024-12
  [30, 0, 8, 123], // 2025-01
  [64, 0, 4, 124], // 2025-02
  [72, 0, 21, 129], // 2025-03
  [81, 0, 32, 122], // 2025-04
  [84, 0, 20, 120], // 2025-05
  [42, 0, 45, 67], // 2025-06
  [79, 0, 14, 131], // 2025-07
  [69, 0, 6, 75], // 2025-08
  [40, 0, 10, 54], // 2025-09
  [64, 0, 14, 80], // 2025-10
  [33, 0, 18, 57], // 2025-11
  [61, 0, 52, 126], // 2025-12
  [67, 0, 3, 80], // 2026-01
  [48, 0, 0, 54], // 2026-02
  [71, 0, 0, 87], // 2026-03
  [198, 0, 4, 236], // 2026-04
  [100, 0, 7, 142], // 2026-05
  [58, 0, 1, 81], // 2026-06
  [37, 0, 19, 71], // 2026-07
  [201, 0, 6, 214], // 2026-08
  [93, 408, 34, 127], // 2026-09
  [117, 382, 26, 474], // 2026-10
  [66, 176, 5, 364], // 2026-11
  [21, 8, 5, 69], // 2026-12
];

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export const total = sum(months.map(sum));
export const monthTotals = months.map(sum);
export const groupTotals = groups.map((_, g) => sum(months.map((m) => m[g]!)));

export function monthName(index: number) {
  return new Date(Date.UTC(2022, 2 + index, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
