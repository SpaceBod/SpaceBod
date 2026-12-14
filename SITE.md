# Portfolio site

Vite + React + Tailwind v4, deployed to GitHub Pages by `.github/workflows/deploy.yml`.
`README.md` is the GitHub profile README and is not part of the site.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build into dist/
```

## Editing

| What | Where |
|---|---|
| Name, role, intro, links, timeline, skills | `src/site.ts` |
| Projects | `src/content/projects/*.md` |
| Photos (in the repo) | `src/content/photography/<album>/` |
| Photos (no redeploy) | Cloudinary, see below |
| Colours and fonts | `src/styles.css`: `@theme` is dark, `[data-theme='light']` overrides it; the toggle and system-following logic are in `src/theme.ts`, the ASCII colours per theme in `PALETTES` in `src/ascii/AsciiCanvas.tsx` |
| The ASCII hands | `src/ascii/creation.ts`, images in `src/ascii/assets/`, engine in `src/ascii/AsciiCanvas.tsx` |

### Projects

Copy one of the files in `src/content/projects/`, rename it (the file name is the URL), and edit the front matter: `title`, `year`, `summary`, `role`, `where`, `period`, `tags`, `links`, `cover`, `draft` and `order`.
`draft: true` keeps it off the live site. Files starting with `_` are ignored.

### Photos, option 1: in the repo

Drop images into `src/content/photography/<album-folder>/`. A new folder is a new album.
Optional `album.json` in the folder:

```json
{ "title": "Thailand Showcase", "description": "…", "order": 1, "cover": "thai3.jpg", "home": false, "captions": { "thai1.jpg": "Bangkok" } }
```

The cover leads the album and stands in for it on the home page. `"home": false` keeps an album off the home page strip.

You can do this from the GitHub website (Add file → Upload files). Every push rebuilds the site in about a minute,
and the build makes resized WebP copies automatically.

### Photos, option 2: Cloudinary, no redeploy (free)

The site reads a public Cloudinary list in the browser, so new uploads appear within about a minute without touching the repo.

One-time setup:

1. Create a free Cloudinary account (no card needed).
2. Settings → Security → **Restricted media types**: untick **Resource list**, save.
3. Put your cloud name in `src/site.ts` → `cloudinary.cloudName`, commit once.

Then, for each photo (web console or the mobile app):

- add the tag `portfolio`;
- optionally set contextual metadata `album` (for example `Thailand`) and `caption`.

A Cloudinary album with the same name as a repo album is merged into it. With no `album` set, the photo's folder name is used, else "Recent".

## Deploying

1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Push to `main`.

Without a custom domain the site lives at `https://spacebod.github.io/SpaceBod/`; the workflow sets the base path for you.
For a custom domain, add it in Settings → Pages (and remove it from the old `Portfolio` repo first if it uses the same one).
