export interface Project {
  name: string;
  line: string;
  slug: string;
  url: string;
  image: string;
  /** Pencil logo sketches blend into the paper; screenshots do not. */
  sketch?: boolean;
  stack: string;
  note?: string;
  action?: string;
  /** Only some entries in src/content/work have a finished write-up. */
  writeup?: boolean;
}

export const projects: Project[] = [
  {
    name: "FindMytt",
    line: "Search the TikToks you saved and forgot",
    slug: "nested/find-mytt",
    url: "https://www.findmytt.com/",
    image: "/assets/web/fm2-dark.webp",
    sketch: true,
    stack: "FastAPI, Celery, Redis, vector database",
    writeup: true,
  },
  {
    name: "YouTube Mix Converter",
    line: "Turn a YouTube Mix into a shareable playlist",
    slug: "syt",
    url: "https://chromewebstore.google.com/detail/youtube-mix-to-shareable/obkpamjhiffmpgafaioanapphpllppmo",
    image: "/assets/web/syt-dark.webp",
    sketch: true,
    stack: "Chrome extension",
    note: "2,000+ users",
  },
  {
    name: "League of Lenses",
    line: "Turn landscape gameplay into vertical Shorts",
    slug: "lol",
    url: "https://league-of-lenses.vercel.app/",
    image: "/assets/web/lol5-dark.webp",
    sketch: true,
    stack: "Computer vision, AWS Lambda",
    writeup: true,
  },
  {
    name: "Loldle",
    line: "Daily League champion guessing in Discord",
    slug: "loldle",
    url: "https://discord.com/oauth2/authorize?client_id=946477339947204618&scope=bot&permissions=3072&integration_type=0",
    image: "/assets/web/loldle.webp",
    stack: "Discord Activity, Convex, Cloudflare Workers",
    note: "80+ servers, 1.6k+ players",
    action: "Add to Discord",
    writeup: true,
  },
];
