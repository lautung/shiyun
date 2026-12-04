# Design System: Shiyun — Chinese Poems, Line by Line

**Project ID:** `5464079865056696425`

## 1. Visual Theme & Atmosphere

A modern Chinese editorial reading environment: warm paper, ink-dark typography, generous whitespace, fine rules, and restrained cinnabar accents. The design should feel scholarly and calm rather than decorative or nostalgic. Content density is controlled through typography and spacing, not cards, heavy shadows, or ornamental imagery.

The homepage is a focused entry point, not a dashboard. It introduces the reading method and immediately presents the first five learning-sequence rows. The full poem list preserves the same row language across four difficulty bands.

## 2. Color Palette & Roles

- **Warm Paper (`#F7F3EA`)** — primary page background; the dominant field across the site.
- **Paper Surface (`#FFFCF6`)** — restrained raised surface for small interactive controls only; not a card grid.
- **Ink (`#1B1917`)** — primary text, headings, and strong rules.
- **Muted Ink (`#5F5951`)** — secondary text, metadata, and quiet supporting copy.
- **Hairline (`rgba(27, 25, 23, 0.14)`)** — dividers, borders, and structural lines.
- **Cinnabar (`#A3352A`)** — brand glyph, the first learning-row number, `START HERE`, hover titles, and visible keyboard focus. Use sparingly.
- **Focus Ring (`#A3352A`)** — high-visibility keyboard focus with offset from the control.

Light color scheme only. Maintain WCAG AA contrast for body text and controls.

## 3. Typography Rules

- **Display and poem titles:** Source Serif 4, with Noto Serif SC for Chinese glyphs. Use medium or semibold weights, tight leading, and restrained letter spacing.
- **Body reading text:** Source Serif 4 for long-form English; Noto Serif SC for Chinese source text.
- **Navigation, metadata, labels, and controls:** Source Sans 3 with system sans-serif fallbacks. Use small sizes, clear hierarchy, and slight uppercase tracking for labels such as `START HERE`.
- **Brand lockup:** `Shiyun` in the header with small adjacent `诗韵` as an `aria-hidden` graphical glyph. The footer uses the complete lockup `Shiyun · Chinese Poems, Line by Line`.
- **Homepage H1:** `Read a Chinese poem the way a Chinese reader does: one line, then the next.`
- **Homepage subtitle:** `Twenty classical Chinese poems, with pinyin and plain English — line by line.`
- Keep line lengths comfortable; do not center long paragraphs. Do not use decorative Chinese characters outside the approved brand, poem source, and terminology contexts.

## 4. Component Stylings

- **Header:** Flat horizontal navigation with a fine bottom rule. Brand left, primary links right. On narrow screens, navigation wraps beneath the brand without a JavaScript menu.
- **Hero:** Editorial text composition with generous top spacing, a compact eyebrow, strong serif H1, muted subtitle, and one quiet text link to the reading method.
- **Difficulty bands:** Full-width sections separated by fine rules. Band title on the left and a concise note on the right; no background fill or collapse behavior.
- **Poem rows:** Four aligned fields: two-digit sequence number, English title with adjacent Chinese title, poet, and right-aligned level. The entire row is a link. Only the title changes to cinnabar on hover; no row background change.
- **First row:** Cinnabar number `01` and a small `START HERE` label after the title. This marker appears only once across the site.
- **Footer:** Flat, separated by a fine rule. Complete brand lockup plus one concise licensing and attribution line.
- **Buttons and controls:** Squared-off or 2px corner radius, ink or cinnabar text, hairline borders where needed, no heavy shadows. Text links are preferred for editorial navigation.
- **Cards and containers:** Avoid card grids on the homepage and poem list. Use whitespace, typography, and rules to create structure.
- **Forms:** Not part of the first-release UI. If introduced later, use paper-surface backgrounds, hairline strokes, and clear focus rings.
- **Motion:** No client-side animation dependency. Hover and focus states should be immediate, subtle, and accessible.

## 5. Layout Principles

- Desktop content column: 52rem maximum; poem-row column: 46rem maximum, aligned to the hero text.
- Mobile: single column with at least 1.25rem side padding; poem rows become two lines below 560px, keeping sequence, title, and level together and poet beneath.
- Homepage renders exactly five Level 1 poem rows and one `All 20 poems — Levels 1 to 4 →` entry row. No poem body text, vertical poem title, decorative cinnabar block, search, filter, or sort control.
- Poem list renders all available poems in ascending difficulty order, grouped into Level 1–4 bands. Sequence numbers remain continuous and are never renumbered by dynasty.
- Method page uses five fixed, ordered sections with strong editorial hierarchy and generous measure.
- 404 page uses the same header/footer shell, a concise explanation, and a direct route back to the homepage or poem list.
- Zero client JavaScript: all content, navigation, focus states, and reading paths must work in static HTML. No hydration, React Router client runtime, or interactive menu script.
- Responsive behavior must preserve reading order, keyboard access, and visible focus. Do not truncate long bilingual poem titles.
