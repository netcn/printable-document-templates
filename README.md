# netcn Resources (素材库)

Source for [res.netcn.org](https://res.netcn.org/), a free bilingual
resource library. Current content line: printable document templates —
eight templates: resumes, meeting notes, weekly report, monthly budget,
timetable, moving checklist and packing list. Fonts and icons follow.

## Structure

- `data/` — categories and template content (source of truth).
- `build/` — page generator, preview-image generator, validators and checks.
- `assets/` — site CSS/JS and 16 real preview images.
- `files/<slug>/` — Chinese and English PDF + editable HTML downloads.
- `shell/` — shared navigation, theme and language assets.
- Generated pages are committed so the site can be served statically.

## Build

```bash
node build/build.mjs
node build/previews.mjs   # requires Chrome/Chromium
node build/validate.mjs
node build/check.mjs
```

Then serve the directory with any static server. Downloads are direct files;
there is no signup, email gate or upload.

## License

- Content and templates (data, PDF/HTML templates, preview images, text) and
  code (HTML/CSS/JS, build scripts): CC BY 4.0.

Commercial use, modification and redistribution are allowed with credit to
**netcn.org**, a link to <https://res.netcn.org/> and the CC BY 4.0
license. See `LICENSING.md` and `LICENSE.txt`.
