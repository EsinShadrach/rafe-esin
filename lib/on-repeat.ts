/**
 * What I'm listening to: the first songs in a public YouTube Music playlist.
 * YouTube Music has no way to ask what's playing, but every public playlist has
 * a feed, and reading it needs no key.
 */
const PLAYLIST = "PLBGJL8vQ92LY";
const SONGS = 8;
/** Look again this often, in seconds. */
const OFTEN = 10 * 60;
const FRESH = { next: { revalidate: OFTEN } };

export type Song = {
  id: string;
  title: string;
  artist: string;
  /** A wide picture. An album cover is the square in its middle. */
  cover: string;
  href: string;
};

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const plain = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return NAMED[code] ?? whole;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return String.fromCodePoint(point);
  });

/** "Burna Boy - Last Last (Official Video)" by "BurnaBoyVEVO", and the like. */
function tidy(video: string, channel: string) {
  // A song rather than a video: its title is already just the title.
  if (channel.endsWith(" - Topic")) {
    return { title: video, artist: channel.replace(/ - Topic$/, "") };
  }
  const name = video
    .replace(/\s*[([][^)\]]*\b(official|video|audio|lyrics?|visuali[sz]er|clip|mv|hd|4k)\b[^)\]]*[)\]]/gi, "")
    .trim();
  const [artist, ...rest] = name.split(/\s+[-–—]\s+/);
  return rest.length
    ? { title: rest.join(" - "), artist: artist! }
    : { title: name, artist: channel.replace(/VEVO$/, "") };
}

/** The big one, or the small one that every video has. */
async function coverOf(id: string) {
  const big = `https://i.ytimg.com/vi/${id}/hq720.jpg`;
  const { ok } = await fetch(big, { method: "HEAD", ...FRESH });
  return ok ? big : `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

/** Empty if the playlist is, or if YouTube doesn't answer, and then the page just leaves it out. */
export async function getOnRepeat(): Promise<Song[]> {
  // YouTube repeats its last answer for a while, unless the address is new.
  const now = Math.floor(Date.now() / 1000 / OFTEN);
  try {
    const response = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST}&at=${now}`,
      { ...FRESH, signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return [];
    const feed = await response.text();
    const songs = Array.from(feed.matchAll(/<entry>([\s\S]*?)<\/entry>/g), ([, entry]) => {
      const read = (tag: string) =>
        plain(entry!.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1] ?? "");
      const id = read("yt:videoId");
      return {
        id,
        ...tidy(read("title"), read("name")),
        href: `https://music.youtube.com/watch?v=${id}&list=${PLAYLIST}`,
      };
    })
      .filter((song) => song.id && song.title)
      .slice(0, SONGS);
    return await Promise.all(
      songs.map(async (song) => ({ ...song, cover: await coverOf(song.id) })),
    );
  } catch {
    return [];
  }
}
