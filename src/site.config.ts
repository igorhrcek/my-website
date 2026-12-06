/**
 * Site-wide switches. Flip `blog` or `projects` to true when the section is ready to go live.
 * While a section is off, nothing about it is built: no pages, no button, no shell command, no banner rows.
 *
 * `bun run dev:preview` (DECK_PREVIEW=1) turns every section on locally, and shows draft posts,
 * without changing this file.
 */
const preview = process.env.DECK_PREVIEW === '1';

/** The year it all started. `{years}` in the data files becomes the years since then, at build time. */
export const since = 2006;
export const years = new Date().getFullYear() - since;

export const site = {
  /** Public URL: canonical links, social cards, sitemap and robots.txt. */
  url: 'https://igor.hrcek.rs',
  title: "Igor's deck",
  description:
    `Igor Hrček. Senior SRE with a CTO background and ${years} years of building and running web platforms.`,

  features: {
    blog: preview || false,
    projects: preview || false,
    drafts: preview,
  },

  /** The look of the deck: the design's knobs. */
  look: {
    accent: '#e8ff3a',
    scanlines: true,
    glitch: false,
    bootAnimation: true,
  },
};
