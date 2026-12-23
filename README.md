# BeFit website

A fitness center website with a scroll-driven 3D front end, built with Vite, TypeScript, Three.js and GSAP. All 3D models are made in code. Details that are not known yet appear as marked placeholders.

## Set up a fresh copy
Install [Node.js](https://nodejs.org) 22.12 or newer, then run these in the project folder:

```bash
npm install
```

```bash
npm run dev
```

The requirements are in [SPEC.md](SPEC.md), and third-party credits in [CREDITS.md](CREDITS.md).

## See the website
Double-click **Start BeFit.command**. Your browser opens the site. Close the Terminal window to stop it.
If a copy is already running, open the address it printed (usually http://localhost:5173) instead.

## Add your real details
Open **business.json** in TextEdit and type between the quotation marks, for example `"phone": "+1 555 0100"`.
Save, and the website updates. Anything left empty shows as a marked placeholder.

| Entry | What it does |
| --- | --- |
| `siteUrl` | Your web address, such as `https://example.com`. Turns on search engine and link preview data |
| `address`, `mapLink` | Shown on the site and linked to directions. `mapLink` is optional |
| `phone`, `email` | Become tap-to-call and tap-to-email links. `email` also makes the contact form work |
| `hours` | One `{ "days": "...", "time": "..." }` per line, separated by commas |
| `social` | Full links; only the ones you fill in appear |
| `founded`, `story`, `facility` | Texts for the Home and About pages |
| `team` | One `{ "name": "...", "role": "..." }` per person |

Keep the quotation marks and commas as they are; the site stops loading if one is missing.

## The live website
https://arsen3rd-tech.github.io/befit-web/

Every change pushed to the `main` branch on GitHub is published automatically within a few minutes.

To host it elsewhere instead, set `siteUrl` in **business.json** to the new address, run `npm run build`, and upload the contents of the **dist** folder.
