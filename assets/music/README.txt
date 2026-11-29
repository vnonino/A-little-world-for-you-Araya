HOW TO MANAGE LOCAL AUDIO FILES ("this year, 2026")
===================================================

CURRENTLY INCLUDED LOCAL AUDIO FILE:
  PRYVT - happy endings do exist (lyrics).mp3
    -> Matched to Track #16: happy endings do exist — PRYVT

REMAINING 33 TRACKS:
  Tracks without a local audio file configured (`audioSrc: ""` in
  data/playlist.js) automatically offer YouTube listening links/buttons
  ("Listen on YouTube" / "YouTube ↗") without causing player errors,
  404 requests, or stuck playback states.

HOW TO ADD MORE LOCAL AUDIO FILES LATER (ZERO PLAYER CODE CHANGES):
  1. Drop your audio file (.mp3, .m4a, .ogg, or .wav) directly into this
     folder (`assets/music/`).
  2. Open `data/playlist.js` and find the matching track entry.
  3. Set its `audioSrc` field to `"assets/music/<your-exact-filename>"`.
     Example:
       audioSrc: "assets/music/06-oceans-and-engines.mp3"

  Once `audioSrc` is set and the file is present in this folder, the vintage
  vinyl player automatically switches that track from YouTube mode to full
  local turntable playback (rotating vinyl, brass tonearm, progress scrubbing,
  real duration, and volume control). Spaces and parentheses in filenames are
  handled automatically.
