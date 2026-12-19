# In Order Estate design system

Feeling: a calm, careful company you would trust with your family's paperwork. Warm, plain, confident. Never clinical, never cute. The site is only about wills (Texas and Pennsylvania).
Direction is not based on UXKIN examples (not connected); it follows the category's working patterns: phone-first service, price clarity, plain-language legal notices, one action per screen. Audience skews older: large type and accessibility come first (WCAG 2.2 AA).

## Color
| Token | Value | Role |
|---|---|---|
| `--paper` | #f7f3ec | page background |
| `--surface` | #ffffff | cards, forms, header |
| `--ink` | #1f2421 | headings and body text (14.3:1 on paper, 15.8:1 on white) |
| `--ink-soft` | #4d5450 | secondary text and input borders (7.0:1 on paper, 6.6:1 on green-tint) |
| `--line` | #ddd5c7 | borders, dividers |
| `--green` | #2f5641 | primary: buttons, links, phone bar (white text 8.3:1; as text 7.5:1 on paper) |
| `--green-deep` | #223f30 | hover/active, dark bands (white text 11.5:1; green-tint text 9.8:1) |
| `--green-tint` | #e7eee8 | soft panels behind steps and checklists |
| `--clay` | #b4552f | accent: step numbers, small rules, price highlight; large text or marks only (4.4:1 on paper, 4.2:1 on green-tint: below 4.5, so never body text) |
| `--error` | #9b1c1c | form errors (8.2:1 on white) |
| `--ok` | #23633d | form success (7.2:1 on white) |
No gradients. No dark mode in v1.

## Typography
- Headings: Source Serif 4 (self-hosted, 600), gives the warmth and trust a funeral-home-adjacent buyer expects.
- Body and UI: system sans (system-ui, Segoe UI, Roboto, Arial).
- Scale (rem): 3.25 display / 2.5 h1 / 1.875 h2 / 1.375 h3 / 1.125 body (18px) / 1 small / .875 label caps-free.
- Line height 1.6 body, 1.15 display. Max line length 64ch.

## Spacing
8px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Section padding 64px mobile, 96px desktop. Content width 1120px; text columns 640px.

## Shape and depth
Radius 6px (buttons, inputs), 12px (cards, photos). One shadow: `0 1px 2px rgba(31,36,33,.06), 0 8px 24px rgba(31,36,33,.06)` on raised cards only.

## Components
- Buttons: primary (green, white text), secondary (white, green border), text link. 52px tall, 18px semibold. Focus: 3px ink outline, 3px offset. Disabled: 55% opacity.
- Phone: in header on every page; sticky bottom bar on phones with "Call" and "Start your will".
- Cards: white, line border, 12px radius, 32px padding. Never three identical cards in a row without a reason.
- Steps: numbered with clay serif numerals.
- Forms: label above, 52px inputs, 2px border, inline errors, one column.
- Notice (legal): green-tint panel with green left rule. The not-a-law-firm notice text is fixed wording; never paraphrase it.
- Text size control: strip above the header, three 44px buttons (A, A+, A++ = 100/115/130% root size) with aria-pressed; saved in localStorage and applied by an inline head script before paint. Every layout must survive A++ at 320px.
- Required fields: say "(required)" in words (`.req`). Errors: `.field-error` text under the field, prefixed "Error:", linked with aria-describedby.
- Mic button (`.mic`): "Speak your answer" under builder text fields, only when the browser has speech recognition; filled green with ": listening" while active.
- Review list: one section per step, `dt` label / `dd` answer, "Edit" button per step.
- Video slot (`.video-slot`): dashed 16:9 frame saying "Video coming soon" where a Learn video will go. Summary box (`.summary`): white panel with clay left rule.
- Flyer (`.flyer`): letter-size, ink on white, large type; print CSS hides header, footer and mobile bar.

## Imagery
Real photos only: the printed kit, envelope and storage envelope; a kitchen table signing. Until Rex supplies them, use marked placeholder frames (`.photo-slot`) that say what photo goes there. No stock people, no illustrations, no emoji. Icons: none; numbers and words carry the meaning.
