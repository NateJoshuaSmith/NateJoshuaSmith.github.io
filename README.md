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

Contact links are under `profile.links`. Leave one empty to hide it.

## Preview locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly won't load `projects.json`.)
