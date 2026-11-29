/**
 * ============================================================================
 * OUR LITTLE PLAYLIST — "this year, 2026" (34 Tracks)
 * ============================================================================
 *
 * Editable playlist data structure matching the exact Spotify track order.
 *
 * PLAYBACK MODES PER TRACK:
 *   - Local audio file: Set `audioSrc: "assets/music/your-file.mp3"` to play
 *     directly on the vintage vinyl turntable with full playback controls.
 *     (Currently active on Track #16: happy endings do exist — PRYVT.)
 *   - YouTube listening link: Leave `audioSrc: ""` and use `youtubeUrl` so
 *     visitors can open and listen on YouTube smoothly without player errors.
 *     You can replace any search URL with a direct YouTube watch URL anytime.
 *
 * Optional per-track customization:
 *   - `coverArt`: path to a square cover image inside `assets/covers/`
 *   - `note`: short personal thought displayed beneath the song title
 */

window.PLAYLIST_DATA = {
  title: "this year, 2026",
  subtitle: "Our Little Playlist · 34 songs kept like pressed vinyl memories",
  spotifyUrl: "https://open.spotify.com/playlist/5BRBoO0WiKdsuJjzMwghr0",
  defaultCoverArt: "assets/objects/album-cover.jpg",

  // Initial featured track when opening Our Little Playlist:
  // Track #6 — "Oceans & Engines" by NIKI (0-based index: 5)
  initialTrackIndex: 5,

  // Cohesive storybook illustrated sleeve artworks & muted vinyl label palettes
  sleeveThemes: {
    "twilight-ocean": {
      artwork: "assets/objects/album-cover.jpg",
      tint: "linear-gradient(155deg, rgba(169, 198, 224, 0.28) 0%, rgba(250, 240, 214, 0.14) 52%, rgba(124, 148, 174, 0.22) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #f5efe0 0%, #c8d8e4 100%)",
      labelBorder: "#7a92a6",
      editionTag: "Featured Pressing"
    },
    "golden-meadow": {
      artwork: "assets/book/chapter-1.jpg",
      tint: "linear-gradient(150deg, rgba(246, 224, 162, 0.22) 0%, rgba(250, 244, 230, 0.08) 60%, rgba(154, 177, 132, 0.2) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #faf0d7 0%, #e4c591 100%)",
      labelBorder: "#96774d",
      editionTag: "Meadow Edition"
    },
    "picnic-afternoon": {
      artwork: "assets/book/chapter-2.jpg",
      tint: "linear-gradient(150deg, rgba(250, 235, 194, 0.18) 0%, rgba(244, 214, 194, 0.16) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #fbf2de 0%, #e7c6a9 100%)",
      labelBorder: "#9f785c",
      editionTag: "Afternoon Pressing"
    },
    "cottage-window": {
      artwork: "assets/book/chapter-3.jpg",
      tint: "linear-gradient(155deg, rgba(186, 206, 220, 0.2) 0%, rgba(240, 225, 196, 0.18) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #f7f1e3 0%, #d4ccb9 100%)",
      labelBorder: "#877c69",
      editionTag: "Quiet Window"
    },
    "wildflower-envelope": {
      artwork: "assets/book/chapter-4.jpg",
      tint: "linear-gradient(155deg, rgba(244, 209, 200, 0.2) 0%, rgba(220, 230, 208, 0.18) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #faf3e8 0%, #d4dec7 100%)",
      labelBorder: "#7a8d69",
      editionTag: "Pressed Flowers"
    },
    "sky-blossom": {
      artwork: "assets/book/chapter-final.jpg",
      tint: "linear-gradient(155deg, rgba(190, 215, 236, 0.22) 0%, rgba(252, 236, 188, 0.2) 100%)",
      labelBg: "radial-gradient(circle at 38% 35%, #fbf5e4 0%, #e3cba5 100%)",
      labelBorder: "#947855",
      editionTag: "Skyline Edition"
    }
  },

  tracks: [
    {
      number: 1,
      id: "track-01",
      side: "A",
      title: "Terbuang Dalam Waktu",
      artist: "Barasuara",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Terbuang+Dalam+Waktu+Barasuara",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 2,
      id: "track-02",
      side: "A",
      title: "Cukup Dewasa",
      artist: "Wijaya 80",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Cukup+Dewasa+Wijaya+80",
      coverArt: "",
      sleeveTheme: "golden-meadow",
      note: ""
    },
    {
      number: 3,
      id: "track-03",
      side: "A",
      title: "Terakhir Kali",
      artist: "Wijaya 80",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Terakhir+Kali+Wijaya+80",
      coverArt: "",
      sleeveTheme: "picnic-afternoon",
      note: ""
    },
    {
      number: 4,
      id: "track-04",
      side: "A",
      title: "Ini Abadi",
      artist: "Perunggu",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Ini+Abadi+Perunggu",
      coverArt: "",
      sleeveTheme: "golden-meadow",
      note: ""
    },
    {
      number: 5,
      id: "track-05",
      side: "A",
      title: "your wedding",
      artist: "PRYVT",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=your+wedding+PRYVT",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 6,
      id: "track-06",
      side: "A",
      featured: true,
      title: "Oceans & Engines",
      artist: "NIKI",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Oceans+%26+Engines+NIKI",
      coverArt: "",
      sleeveTheme: "twilight-ocean",
      note: ""
    },
    {
      number: 7,
      id: "track-07",
      side: "A",
      title: "Backburner",
      artist: "NIKI",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Backburner+NIKI",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 8,
      id: "track-08",
      side: "A",
      title: "The Apartment We Won't Share",
      artist: "NIKI",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=The+Apartment+We+Won%27t+Share+NIKI",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 9,
      id: "track-09",
      side: "A",
      title: "Stuck",
      artist: "LANY",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Stuck+LANY",
      coverArt: "",
      sleeveTheme: "sky-blossom",
      note: ""
    },
    {
      number: 10,
      id: "track-10",
      side: "A",
      title: "'Cause You Have To",
      artist: "LANY",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=%27Cause+You+Have+To+LANY",
      coverArt: "",
      sleeveTheme: "twilight-ocean",
      note: ""
    },
    {
      number: 11,
      id: "track-11",
      side: "A",
      title: "About You",
      artist: "The 1975",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=About+You+The+1975",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 12,
      id: "track-12",
      side: "A",
      title: "Shape of My Heart",
      artist: "Backstreet Boys",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Shape+of+My+Heart+Backstreet+Boys",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 13,
      id: "track-13",
      side: "A",
      title: "Merry Christmas, Please Don't Call",
      artist: "Bleachers",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Merry+Christmas%2C+Please+Don%27t+Call+Bleachers",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 14,
      id: "track-14",
      side: "A",
      title: "You'll Be in My Heart",
      artist: "NIKI",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=You%27ll+Be+in+My+Heart+NIKI",
      coverArt: "",
      sleeveTheme: "golden-meadow",
      note: ""
    },
    {
      number: 15,
      id: "track-15",
      side: "A",
      title: "everything u are",
      artist: "Hindia",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=everything+u+are+Hindia",
      coverArt: "",
      sleeveTheme: "sky-blossom",
      note: ""
    },
    {
      number: 16,
      id: "track-16",
      side: "A",
      title: "happy endings do exist",
      artist: "PRYVT",
      audioSrc: "assets/music/PRYVT - happy endings do exist (lyrics).mp3",
      youtubeUrl: "https://www.youtube.com/results?search_query=happy+endings+do+exist+PRYVT",
      coverArt: "",
      sleeveTheme: "picnic-afternoon",
      note: ""
    },
    {
      number: 17,
      id: "track-17",
      side: "A",
      title: "Closure",
      artist: "Pamungkas",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Closure+Pamungkas",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 18,
      id: "track-18",
      side: "B",
      title: "Too Good At Goodbyes",
      artist: "Sam Smith",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Too+Good+At+Goodbyes+Sam+Smith",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 19,
      id: "track-19",
      side: "B",
      title: "Treat You Better",
      artist: "Shawn Mendes",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Treat+You+Better+Shawn+Mendes",
      coverArt: "",
      sleeveTheme: "sky-blossom",
      note: ""
    },
    {
      number: 20,
      id: "track-20",
      side: "B",
      title: "We Don't Talk Anymore",
      artist: "Charlie Puth, Selena Gomez",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=We+Don%27t+Talk+Anymore+Charlie+Puth+Selena+Gomez",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 21,
      id: "track-21",
      side: "B",
      title: "I'm Not The Only One",
      artist: "Sam Smith",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=I%27m+Not+The+Only+One+Sam+Smith",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 22,
      id: "track-22",
      side: "B",
      title: "back to friends",
      artist: "sombr",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=back+to+friends+sombr",
      coverArt: "",
      sleeveTheme: "picnic-afternoon",
      note: ""
    },
    {
      number: 23,
      id: "track-23",
      side: "B",
      title: "A Sorrowful Reunion",
      artist: "Reality Club",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=A+Sorrowful+Reunion+Reality+Club",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 24,
      id: "track-24",
      side: "B",
      title: "I Wish I Was Your Joke",
      artist: "Reality Club, Bilal Indrajaya",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=I+Wish+I+Was+Your+Joke+Reality+Club+Bilal+Indrajaya",
      coverArt: "",
      sleeveTheme: "twilight-ocean",
      note: ""
    },
    {
      number: 25,
      id: "track-25",
      side: "B",
      title: "we can't be friends (wait for your love)",
      artist: "Ariana Grande",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=we+can%27t+be+friends+wait+for+your+love+Ariana+Grande",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 26,
      id: "track-26",
      side: "B",
      title: "Strawberries & Cigarettes",
      artist: "Troye Sivan",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Strawberries+%26+Cigarettes+Troye+Sivan",
      coverArt: "",
      sleeveTheme: "picnic-afternoon",
      note: ""
    },
    {
      number: 27,
      id: "track-27",
      side: "B",
      title: "I Always Wanna Die (Sometimes)",
      artist: "The 1975",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=I+Always+Wanna+Die+Sometimes+The+1975",
      coverArt: "",
      sleeveTheme: "twilight-ocean",
      note: ""
    },
    {
      number: 28,
      id: "track-28",
      side: "B",
      title: "Sorry",
      artist: "Pamungkas",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Sorry+Pamungkas",
      coverArt: "",
      sleeveTheme: "wildflower-envelope",
      note: ""
    },
    {
      number: 29,
      id: "track-29",
      side: "B",
      title: "if u could see me cryin' in my room",
      artist: "Arash Buana, raissa anggiani",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=if+u+could+see+me+cryin%27+in+my+room+Arash+Buana+raissa+anggiani",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 30,
      id: "track-30",
      side: "B",
      title: "Meant 2 Be",
      artist: "kira, Nuca",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Meant+2+Be+kira+Nuca",
      coverArt: "",
      sleeveTheme: "golden-meadow",
      note: ""
    },
    {
      number: 31,
      id: "track-31",
      side: "B",
      title: "I Love You but I'm Letting Go",
      artist: "Pamungkas",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=I+Love+You+but+I%27m+Letting+Go+Pamungkas",
      coverArt: "",
      sleeveTheme: "sky-blossom",
      note: ""
    },
    {
      number: 32,
      id: "track-32",
      side: "B",
      title: "In My Blood",
      artist: "Shawn Mendes",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=In+My+Blood+Shawn+Mendes",
      coverArt: "",
      sleeveTheme: "twilight-ocean",
      note: ""
    },
    {
      number: 33,
      id: "track-33",
      side: "B",
      title: "I Don't Wanna Live Forever",
      artist: "ZAYN, Taylor Swift",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=I+Don%27t+Wanna+Live+Forever+ZAYN+Taylor+Swift",
      coverArt: "",
      sleeveTheme: "cottage-window",
      note: ""
    },
    {
      number: 34,
      id: "track-34",
      side: "B",
      title: "Kalibata, 2012",
      artist: "Perunggu",
      audioSrc: "",
      youtubeUrl: "https://www.youtube.com/results?search_query=Kalibata+2012+Perunggu",
      coverArt: "",
      sleeveTheme: "golden-meadow",
      note: ""
    }
  ]
};
