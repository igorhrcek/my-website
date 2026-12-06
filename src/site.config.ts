/**
 * Site-wide switches. Flip `blog` or `projects` to true when the section is ready to go live.
 * While a section is off, nothing about it is built: no pages, no button, no shell command, no banner rows.
 *
 * `bun run dev:preview` (DECK_PREVIEW=1) turns every section on locally, and shows draft posts,
 * without changing this file.
 */
const preview = process.env.DECK_PREVIEW === '1';

export const site = {
  /** Public URL, used for canonical links and social cards. Set it once the domain is known. */
  url: '' as string,
  title: "Igor's deck",
  description:
    'Igor Hrček. Senior SRE with a CTO background and 15+ years of building and running web platforms.',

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
