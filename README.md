# Echoes of Future Matter — static site rebuild

Rebuild of https://www.echofuturematter.com/ as a self-contained static site on
GitHub Pages. Design intent: preserve the source style and texts, restructure
for readability, present interviews and events as one chronological feed, and add
conservative interactivity.

## Pages
- `/` home — masthead, intro, Speculative Futures of Making, Interviews & Events
  feed, Sign up for future events, From Speculation to Market (dual engine),
  Follow our journey, Get in touch.
- `/interviews` — full Interviews & Events feed (newest first; type + year filter).
- `/about`, `/about-us-1` (contact), `/newsletter`.
- `/daghan`, `/ollu`, `/sofia` — interview detail pages (URLs preserved, now with
  date + one-line lede + back link).
- `/events/bay-locality` — overview + results recap (LinkedIn, dated post/article
  attribution) + photo gallery with lightbox.
- `/events/design-week` — overview + results recap + artifacts + photo gallery
  with lightbox. This is the single gallery home: `/gallery` (and `/gallery.html`)
  redirect here (`events/design-week.html#gallery`).
- `/events/makers` — event detail page (self-contained page compiled from source
  material).

## Interactivity (within the conservative style)
Feed filter (All | Interview | Event + year), gallery lightbox (on both event
pages), masthead nav active state, smooth in-page anchors, back-to-top, mailto
contact. Newsletter "Sign up for future events" form posts in place via a hidden
iframe (stay-on-site) with double opt-in. No scroll effects, no carousels outside
the galleries.

## Notes
- Text preserved verbatim with minor copy corrections and structural normalizations
  (one date format, one casing rule, heading normalization, paragraph splits).
- All images local (no hotlinking).