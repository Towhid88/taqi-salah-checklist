# My Little Salah Garden — Modular Version 5

A child-friendly, offline-first Salah and daily goals journal. It runs as a static website: no paid API, server, account, database, or subscription is required.

## Project structure

```text
salah-journal/
├── index.html              # App page and interface markup
├── styles.css              # All visual styles
├── app.js                  # App startup, state coordination and event wiring
├── js/
│   ├── config.js           # Prayer names, default tasks and storage key
│   ├── utils.js            # Shared date, time, HTML and UI helpers
│   ├── storage.js          # Browser storage, migration and JSON backup
│   ├── prayers.js          # Prayer records and prayer UI
│   ├── checklist.js        # Daily tasks and custom task management
│   ├── garden.js           # Flower garden display
│   └── reports.js          # Monthly Word-compatible and PDF reports
├── assets/                 # Add images, characters, flowers and icons here
├── styles.css              # Styling
├── sw.js                   # Offline caching (service worker)
├── manifest.webmanifest    # Installable app metadata
└── icon.svg                # App icon
```

## How the code is organised

- `app.js` is the coordinator. It loads the saved state, selects the active date, connects buttons/forms, and asks feature modules to render.
- Each feature module has one main responsibility. For example, garden changes belong in `js/garden.js`; report changes belong in `js/reports.js`.
- `js/storage.js` is the only module that reads/writes the main saved state in localStorage.
- Shared constants belong in `js/config.js`; shared helper functions belong in `js/utils.js`.
- Keep the module script in `index.html` as `<script type="module" src="app.js"></script>`.

## Deploy free

### Netlify
1. Download and extract the project ZIP.
2. Open https://app.netlify.com/drop
3. Drag the `salah-journal` folder onto the page.

### GitHub Pages
1. Create a repository and upload the contents of `salah-journal` to its root.
2. In repository Settings → Pages, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then Save.

The app uses JavaScript ES modules, so run it through Netlify, GitHub Pages, or a local development server. Opening `index.html` directly as a `file://` page may block module imports in some browsers.

## Features

- Record and edit prayers for today or any selected past date.
- One-tap DONE flow opens with the current time already filled in; adjust it if needed.
- Daily checklist with five starter goals and custom tasks.
- My Little Garden: completed prayers and tasks bloom; unrecorded items look sleepy. Flowers do not disappear.
- Monthly Word-compatible `.doc` report and print-to-PDF report.
- Downloadable JSON backup.
- Local browser storage and offline support after the first successful load.
- Migration from the earlier `salahJournal_v1` prayer record format.

## Privacy and data

All records stay in the browser on the device where they are entered. There is no cloud sync. Clearing browser data may erase records, so download a JSON backup regularly. Use the same browser and website address to access the same local data.

## Updating the app

1. Keep this folder as the master project.
2. Make changes only in the relevant module whenever possible.
3. If you add, rename, or remove a JavaScript module, update the import statements and the `FILES` list in `sw.js`.
4. Test the app after changes, then commit/push the updated files to GitHub. Netlify can redeploy automatically from the connected repository.
5. Increase the cache name in `sw.js` when releasing a new version so installed copies fetch the latest files.

## Monthly PDF

Choose a month and tap **Print / Save PDF**. In the print dialog, select **Save as PDF**.
