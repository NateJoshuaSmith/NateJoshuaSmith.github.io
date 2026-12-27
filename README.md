# NateJoshuaSmith.github.io

My portfolio site, live at https://natejoshuasmith.github.io.

Plain HTML, CSS, and a little JavaScript. No build step.

## Add or change a project

Edit `projects.json`. Each project is one entry:

```json
{
  "name": "My Project",
  "summary": "One or two sentences on what it does.",
  "tech": ["Python", "SQLite"],
  "repo": "https://github.com/NateJoshuaSmith/my-project",
  "demo": ""
}
```

`demo` and `status` are optional. Cards show in the order they appear in the file.

Set `"featured": true` to show a project as a big card at the top. Featured cards can also have `highlights` (a list of short lines) and `images` (each with `src` and `alt`).

A featured card can have `clips` instead of `images`: one screen that plays short, silent screen recordings, with a button for each.

```json
"clips": [
  {
    "label": "Find a spot",
    "caption": "One short line on what the clip shows.",
    "video": "videos/my-clip.mp4",
    "poster": "videos/my-clip.jpg"
  }
]
```

- Clips are MP4s in `videos/`, 10 to 15 seconds and about 2 MB or less each. Phone clips are 600×1304.
- For a website, add `"wide_clips": true` to the project and use 1280×960 clips.
- For game footage, use `"wide_clips": "game"` and 1280×702 clips (16:9 with the window edges cropped).
- `poster` is the still shown before the clip plays, and to anyone who has reduced motion turned on.
- A clip plays muted, and only while it's on screen. It downloads the first time it plays.

A featured card can have `diagrams`: previews that open full size when clicked. Each has a `label`, `src` and `alt`.

## Case studies

A featured project can have an optional `case_study`. It shows as a "Read the case study" section that opens under the card. It's a plain `<details>`, so it works without JavaScript and with the keyboard.

```json
"case_study": {
  "problem": "2 or 3 sentences: what was wrong and who it hurt.",
  "approach": "3 or 4 sentences: how it's built, in plain words.",
  "hardest_decision": "One real tradeoff: what I picked, what I gave up, and why.",
  "results": ["Concrete numbers the repo backs up, one per line."],
  "next": "What I'd improve or do differently."
}
```

- Every field is optional. A missing or empty field is left off.
- `results` can be one string or a list. A list shows as bullet points.
- Only claim what the repo shows. When a number would help but isn't measured yet, write `TODO:` and what to measure. Anything from `TODO:` on is left off the page, so a list item that starts with `TODO:` doesn't show at all.

Contact links are under `profile.links`. Leave one empty to hide it.

## Preview locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly won't load `projects.json`.)
