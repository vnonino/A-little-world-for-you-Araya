# A Little World for Araya

An interactive illustrated storybook and peaceful countryside experience built with pure **HTML5, CSS3, and Vanilla JavaScript** — zero build tools required and ready for **GitHub Pages**.

---

## Project Structure

```text
a-little-world-for-araya/
├── index.html                   # Complete semantic HTML structure
├── style.css                    # Painterly storybook design system, 3D book & responsive layout
├── script.js                    # Interactive engine (book, transition, meadow, 4 features)
├── data/
│   ├── playlist.js              # All 34 tracks of "this year, 2026" in exact Spotify order + YouTube URLs
│   └── content.js               # Complete personal apology letter, chapters, game & meadow notes
└── assets/
    ├── backgrounds/             # Layered watercolor sky, clouds, distant & foreground hills
    ├── book/                    # Hardcover botanical cover & 5 storybook chapter illustrations
    ├── characters/              # Storybook creator portrait SVG reference
    ├── covers/                  # Optional custom square album artwork per track
    ├── icons/                   # Chamomile daisy favicon
    ├── illustrations/           # Layered apple tree & picnic couple/blanket cutouts
    ├── music/                   # Local audio tracks (includes PRYVT - happy endings do exist (lyrics).mp3)
    ├── objects/                 # Apples, paper airplane, album cover, diary, basket, signs, flowers
    ├── sounds/                  # Optional custom SFX folder (gentle Web Audio SFX built in)
    └── textures/                # Subtle cold-press watercolor paper grain
```

---

## 1. Our Little Playlist — `this year, 2026` (34 Tracks)

- Managed cleanly in **[`data/playlist.js`](data/playlist.js)**.
- Contains all **34 tracks** in the exact order of the Spotify playlist reference (`https://open.spotify.com/playlist/5BRBoO0WiKdsuJjzMwghr0`).
- Opens initially on **Track #6 — *Oceans & Engines* by NIKI** as the featured track, while allowing full exploration of all 34 tracks across **Side A (01–17)** and **Side B (18–34)**.

### Hybrid Playback: Local Turntable Audio + YouTube Links

The vinyl player handles local MP3 files and YouTube-linked tracks side by side without errors, missing-file 404 requests, or stuck states:

- **Local Turntable Playback (1 track ready right now):**
  - **Track #16 — *happy endings do exist* by PRYVT** is matched to [`assets/music/PRYVT - happy endings do exist (lyrics).mp3`](assets/music/PRYVT%20-%20happy%20endings%20do%20exist%20(lyrics).mp3).
  - Plays directly on the illustrated vintage vinyl player with spinning disc animation, swinging brass tonearm, real duration, progress seeking, and volume controls — plus a quick **"Play here: happy endings do exist"** chip beneath the turntable.
- **YouTube Listening Links (remaining 33 tracks):**
  - All other 33 tracks keep `audioSrc: ""` so the browser never attempts to load missing local files.
  - Each track includes a matching `youtubeUrl` in [`data/playlist.js`](data/playlist.js), displayed both in the warm **"Listen on YouTube ↗"** panel on the turntable and as a direct **"YouTube ↗"** button on every liner-notes row (and pressing Play on a YouTube-only track opens it directly in a new tab).

### Adding More Local Audio Files Later (Zero Player Code Changes)

1. Drop additional local audio files (`.mp3`, `.m4a`, `.ogg`, or `.wav`) inside `assets/music/`.
2. Open [`data/playlist.js`](data/playlist.js) and set `audioSrc` on the matching track to `"assets/music/<exact-filename>"` (filenames with spaces or parentheses are encoded automatically).
3. That track will immediately switch from YouTube mode to full local vinyl playback — no changes to `index.html`, `style.css`, or `script.js` required.
4. Optionally replace any track's `youtubeUrl` with a direct YouTube video URL, drop custom square cover art in `assets/covers/` (`coverArt`), or add personal notes to a track's `note` field. See [`assets/music/README.txt`](assets/music/README.txt) for a quick reference.

---

## 2. Personal Content & Apology Letter

- **Apology Letter**: The complete verbatim personal letter lives in `apologyLetter` inside [`data/content.js`](data/content.js) and renders across four connected warm ivory cotton stationery sheets (`i`–`iv`) with botanical corners and a closing sage wax seal.
- **Editable Placeholder Sections Remaining**: Storybook chapter copy (`chapters`), Punch My Face lines (`punchGame`), Diary starter note (`diary`), and hidden countryside notes (`hiddenMessages`) are cleanly organized inside [`data/content.js`](data/content.js) for whenever you want to personalize them further.

---

## 3. Deploying to GitHub Pages

This project uses relative asset paths and pure static files:

1. Push all files inside this folder (`index.html`, `style.css`, `script.js`, `data/`, and `assets/`) to your GitHub repository's `main` branch.
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Visit `https://<your-username>.github.io/<repo-name>/`.
