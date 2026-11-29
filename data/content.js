/**
 * ============================================================================
 * A LITTLE WORLD FOR ARAYA — EDITABLE PERSONAL CONTENT
 * ============================================================================
 *
 * Welcome! Almost all personal text, chapters, letter paragraphs, playlist
 * tracks, mini-game lines, and hidden meadow messages live right here in this
 * single file so you can update everything easily without touching the layout
 * or application code.
 *
 * NOTE: The copy below is temporary concept-preview placeholder text.
 * Replace any string inside quotes "..." with your own personal words.
 * Keep the commas and quote marks intact!
 */

window.WORLD_CONTENT = {
  /* --------------------------------------------------------------------------
   * 1. SITE & STORYBOOK COVER TEXT
   * ------------------------------------------------------------------------ */
  site: {
    pageTitle: "A Little World for Araya",
    bookTitle: "A Little Story for You",
    bookSubtitle: "Made with love, just for you.",
    openBookPrompt: "Open the book",
    skipIntroLabel: "Skip Intro",
    lastPageAction: "Turn the Last Page",
    returnToMeadowLabel: "Back to the Meadow",
  },

  /* --------------------------------------------------------------------------
   * 2. STORYBOOK CHAPTERS (Opening Sequence)
   *    You can edit titles, text lines, or replace chapter image paths inside
   *    assets/book/. Keep each chapter to 2–3 gentle lines for comfortable reading.
   * ------------------------------------------------------------------------ */
  chapters: [
    {
      id: "chapter-1",
      numeral: "Chapter I",
      title: "Once Upon a Time",
      illustration: "assets/book/chapter-1.jpg",
      illustrationAlt: "A peaceful sunlit countryside meadow with wildflowers and an apple tree",
      paragraphs: [
        "Every little story begins in a quiet place — somewhere warmed by morning sunlight and soft breezes.",
        "This small book is a doorway to a peaceful corner made just for you, at your own unhurried pace."
      ],
      caption: "A quiet hill beneath a summer sky"
    },
    {
      id: "chapter-2",
      numeral: "Chapter II",
      title: "The Little Things",
      illustration: "assets/book/chapter-2.jpg",
      illustrationAlt: "Two people sitting peacefully on a picnic blanket surrounded by wildflowers and apples",
      paragraphs: [
        "Often it is the smallest moments that linger the longest — unhurried afternoons, simple kindness, and ordinary details that quietly mean everything.",
        "Place your own personal reflections here whenever you are ready to make this chapter yours."
      ],
      caption: "Simple hours in the afternoon light"
    },
    {
      id: "chapter-3",
      numeral: "Chapter III",
      title: "Things Left Unsaid",
      illustration: "assets/book/chapter-3.jpg",
      illustrationAlt: "An open cottage window with sunlight shining across a folded letter and a chamomile flower",
      paragraphs: [
        "Sometimes the words that matter most sit quietly by the window, waiting for the right moment to be spoken honestly.",
        "Not loudly, and never in a hurry — just written gently, from the heart."
      ],
      caption: "Words kept in the quiet afternoon"
    },
    {
      id: "chapter-4",
      numeral: "Chapter IV",
      title: "A Little Apology",
      illustration: "assets/book/chapter-4.jpg",
      illustrationAlt: "A sealed cream envelope and handwritten letter resting among chamomile and wildflowers",
      paragraphs: [
        "I wanted to build a small place where I could say I am sorry properly — thoughtfully, sincerely, and with care.",
        "Just beyond the final page, there is a little sunlit meadow waiting for you to wander through."
      ],
      caption: "Folded with care among wildflowers"
    },
    {
      id: "chapter-final",
      numeral: "The Last Chapter",
      title: "The Last Chapter",
      illustration: "assets/book/chapter-final.jpg",
      illustrationAlt: "A blossoming apple tree in golden sunbeams with a small white paper airplane flying into a blue sky",
      paragraphs: [
        "And perhaps, this is where a little new beginning starts."
      ],
      subtext: "Step gently into the meadow beyond this page.",
      isFinal: true
    }
  ],

  /* --------------------------------------------------------------------------
   * 3. FEATURE A — APOLOGY LETTER (Triggered by the Paper Airplane)
   *    Complete personal letter preserved verbatim across connected stationery
   *    sheets for comfortable, unhurried reading on desktop and mobile.
   * ------------------------------------------------------------------------ */
  apologyLetter: {
    salutation: "Araya,",
    pages: [
      {
        numeral: "i",
        paragraphs: [
          "Hi. I don't really know how to start this message, and honestly, aku juga nggak tahu harus menyampaikan semuanya dengan cara seperti apa. It has been quite a while since everything happened between us, around three months since we decided to end things, and I know we have gone through moments where we barely talked, felt awkward around each other, or even had some tension at work. Considering that we work in the same place, I know things haven't always been easy or comfortable, and I am sorry for how things turned out between us.",
          "I think there are things I still want to say to you, not because I want to bring everything back or change what has already happened, but because I feel that I owe you an honest apology and a proper goodbye. There are things I haven't been able to express properly, and perhaps I have been holding them for too long.",
          "First of all, I want to say that I am sorry, Araya. I'm sorry for the way things ended, for the confusion I brought into your life, for the decisions I made, and for the position I put you in. I know that maybe everything happened too quickly, and perhaps you were left with questions that didn't get proper answers. You deserved clarity, honesty, and a better way of handling things from me. I am sorry that I wasn't able to give you those things when it mattered.",
          "Honestly, I have been lost myself. Even when I made the decision to end our relationship, there was a part of me that felt that it was the right thing to do, but somehow it also felt wrong. I couldn't really explain everything I was feeling at that time, and even until now, I am still trying to understand some of the decisions I made and why things eventually turned out this way. It was a difficult situation for me to navigate, but I know that my confusion shouldn't have come at the expense of your feelings.",
          "I also want to be honest about the situation involving my mom. I know that she has her own preference, and unfortunately, that preference was not really towards you. I know this was something that eventually affected my decision, and I don't think it would be fair if I didn't acknowledge it. I was in a position where I had to deal with my own feelings, my mom's expectations, and everything that was happening around me. I didn't handle it as well as I should have, and I know that you were also affected by a situation that wasn't entirely yours to carry."
        ]
      },
      {
        numeral: "ii",
        paragraphs: [
          "Regarding Andrea, I want you to know that when I decided to be with you, she wasn't part of my consideration at all. I didn't start our relationship thinking about her or comparing you with anyone else. But as things unfolded, Andrea came back into the picture in a different way, showing a significant effort to redeem what she had done in the past. Eventually, I decided to forgive her, and that decision somehow aligned with my mom's preference as well. I knew that going against that situation could potentially create a much bigger problem, and honestly, at that time, I was already feeling lost and didn't really know how to navigate everything properly.",
          "I am not telling you this to justify my decision, nor to make it sound like you were somehow less than anyone else. I don't want you to think that you were simply an option, or that the 28 days we spent together meant nothing to me. I chose to be with you at that time, and I genuinely meant it. But I also know that the way I handled everything afterward was probably unfair to you, and for that, I am truly sorry. You didn't deserve to be caught in the middle of my own confusion, my family situation, and the decisions that I wasn't mature enough to handle properly.",
          "I know 28 days might sound short, and perhaps compared to other relationships, ours didn't have that much time to build so many things. But I don't think the length of a relationship necessarily determines whether the feelings, the memories, or the impact it leaves are meaningful. I still appreciate the time we spent together, the conversations we had, the moments we shared, the way we got to know each other, and the little things that happened during those days. I am grateful that I got to know you beyond just being colleagues, and that for a short period of time, we were able to share something more personal with each other.",
          "I'm sorry for the awkwardness that followed our breakup, especially when we had to see each other at work. I know there were times when things felt uncomfortable, when we didn't really talk, when we probably didn't know how to act around each other, and when the atmosphere between us wasn't as good as it used to be. I never wanted things to become that way, but I understand that sometimes people need time and space to process what has happened. I am sorry if my presence, my silence, or the way I acted during those moments made things harder for you.",
          "I guess one of the things I have learned from all of this is that making decisions about relationships and life isn't always as simple as knowing what we want. Sometimes there are external circumstances, expectations, family matters, our own emotional condition, and things that we haven't properly figured out within ourselves. But regardless of all those things, I still believe that I need to be more responsible for the way I make decisions, especially when those decisions involve someone else's feelings. I need to learn to be more mature, more honest, and more certain about what I am doing, instead of letting confusion become something that hurts other people."
        ]
      },
      {
        numeral: "iii",
        paragraphs: [
          "I also want to thank you, Araya. Thank you for the time you gave me, for the effort you made, for your willingness to get to know me, for the conversations, and for the moments we shared. Thank you for being part of that short chapter of my life. I may not have expressed it properly, but I appreciate the way you were present during those 28 days, and I hope there were also good moments for you to remember, despite how things eventually ended.",
          "I don't regret getting to know you, and I don't want this ending to make you feel that everything we had was a mistake. Sometimes things happen in our lives that don't last as long as we expected, and sometimes we have to accept that a chapter ends before we are ready to fully understand it. I think that is what happened to us. I know it wasn't the ending either of us would have wanted, and I am sorry that it happened in a way that might have left you disappointed or hurt.",
          "I don't know how things will be between us from now on, especially since we still work in the same environment. But I genuinely hope we can slowly leave the tension behind and be okay with each other's presence. I don't expect us to immediately be comfortable, nor do I expect you to simply forget what happened. I just hope that someday we can greet each other normally, talk when necessary, and maintain a good relationship as colleagues without carrying the heaviness of what happened between us. I think that would be a good thing for both of us.",
          "This message is probably my way of properly closing this chapter. I don't want to keep bringing up the past, nor do I want us to keep holding on to a situation that has already ended. I think we both deserve to move forward with our own lives, to grow, to learn from what happened, and to find peace in whatever comes next. And although I cannot change how things happened, I can at least acknowledge my mistakes and sincerely apologize for them.",
          "I hope life brings you good things, Araya. I hope you find happiness in the things you do, success in the things you are working towards, people who genuinely care about you, and a life that makes you feel peaceful and fulfilled. I hope you get to experience things that make you excited about your future, and I hope you never have to question your worth because of how things ended between us."
        ]
      },
      {
        numeral: "iv",
        paragraphs: [
          "I am sorry for the way I handled everything, for the confusion, for the disappointment, and for the things I should have done better. And thank you for the 28 days we shared, for your time, your effort, and for allowing me to be part of your life, even if only for a short while.",
          "I think this is my way of saying goodbye, Araya. Not because I want to erase what happened, but because I want to leave this chapter with honesty, respect, and gratitude. I hope we can both move forward without having to carry the resentment or awkwardness any longer than necessary.",
          "Take care of yourself, Araya. I genuinely wish you well, and I hope good things will always find their way to you."
        ],
        closingLine: "I'm sorry, and thank you for everything. Goodbye, Araya."
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * 4. FEATURE B — PUNCH MY FACE MINI-GAME (Triggered by the Wooden Face Sign)
   *    Add, remove, or personalize the funny reactions below.
   * ------------------------------------------------------------------------ */
  punchGame: {
    title: "Punch My Face",
    subtitle: "If you are still even a tiny bit annoyed at me, go right ahead.",
    hint: "Tap or click my face as many times as you need.",
    replayLabel: "Okay, truce (Reset)",
    idleMessage: "I'm ready. Give me your best shot.",
    resetMessage: "Phew… thank you for sparing me! (You can still boop me again anytime.)",
    messages: [
      "Okay, I deserved that!",
      "Ouch! Fair enough.",
      "That one was personal!",
      "I promise I'm learning!",
      "You can have one more.",
      "My cheek is officially turning apple-red.",
      "Alright, alright — I really am sorry!",
      "Still grumpy? Go ahead, I can take it.",
      "Okay, I might need a tiny pastel band-aid now.",
      "Message received loud and clear!",
      "Bonk accepted with full humility.",
      "Hey, at least my hair looks softer now?"
    ]
  },

  /* --------------------------------------------------------------------------
   * 5. FEATURE C — OUR LITTLE PLAYLIST ("this year, 2026")
   *    Managed cleanly in its own dedicated file: data/playlist.js
   * ------------------------------------------------------------------------ */
  playlist: window.PLAYLIST_DATA || null,

  /* --------------------------------------------------------------------------
   * 6. FEATURE D — YOUR LITTLE DIARY (Triggered by the Illustrated Notebook)
   *    Entries are saved locally in the visitor's browser (localStorage).
   * ------------------------------------------------------------------------ */
  diary: {
    title: "Your Little Diary",
    subtitle: "A quiet corner for whatever is on your mind today.",
    privacyNote: "Your notes are stored privately right here in your browser (localStorage) — nothing is uploaded or sent anywhere.",
    emptyState: "The pages are fresh and waiting for your first entry.",
    moods: [
      { id: "sunny", label: "Sunny" },
      { id: "peaceful", label: "Peaceful" },
      { id: "cozy", label: "Cozy" },
      { id: "thoughtful", label: "Thoughtful" },
      { id: "rainy", label: "A Bit Cloudy" },
      { id: "grateful", label: "Warm" }
    ],
    // Shown once on first visit so you can preview reading, editing, and deleting.
    // Feel free to edit or set starterEntry: null to start completely blank.
    starterEntry: {
      id: "starter-welcome",
      title: "A blank little page for you",
      mood: "peaceful",
      dateLabel: "First Visit",
      body: "This is a temporary sample note so you can see how diary entries appear on the page. Try editing it, deleting it, or writing a brand-new note on the left!"
    }
  },

  /* --------------------------------------------------------------------------
   * 7. COUNTRYSIDE OBJECT LABELS & HIDDEN DISCOVERY MESSAGES
   *    Every interactive object in the illustrated meadow pulls its label and
   *    editable hidden message from right here.
   * ------------------------------------------------------------------------ */
  countrysideObjects: {
    paperAirplane: {
      label: "A Letter for You",
      ariaLabel: "Paper airplane in the sky — Open the Apology Letter"
    },
    punchSign: {
      label: "Punch My Face",
      ariaLabel: "Playful wooden face sign — Open the Punch My Face mini-game"
    },
    vinylAlbum: {
      label: "Our Little Playlist",
      ariaLabel: "Vinyl record sleeve on the picnic blanket — Open Our Little Playlist"
    },
    diaryNotebook: {
      label: "Your Little Diary",
      ariaLabel: "Illustrated notebook on the picnic blanket — Open Your Little Diary"
    },
    picnicBasket: {
      label: "Picnic Basket",
      ariaLabel: "Woven picnic basket — Reveal a special note"
    },
    meadowSignpost: {
      label: "Meadow Signpost",
      ariaLabel: "Wooden meadow signpost — Read a small guide note"
    }
  },

  hiddenMessages: {
    // 6 individual apples hanging on the apple tree
    apples: [
      {
        title: "First Little Apple",
        text: "[Editable apple note 1] Thank you for taking a quiet walk through this little meadow."
      },
      {
        title: "Sunlit Apple",
        text: "[Editable apple note 2] You can replace each apple's message with a small sweet thought."
      },
      {
        title: "Sweet Orchard Note",
        text: "[Editable apple note 3] Even small things grow better with patience and warm sunlight."
      },
      {
        title: "Branch Secret",
        text: "[Editable apple note 4] Remember to take a deep breath today — you deserve gentle days."
      },
      {
        title: "Rosy Apple",
        text: "[Editable apple note 5] Keep looking around — there are notes resting in the wildflowers too."
      },
      {
        title: "Highest Apple",
        text: "[Editable apple note 6] You reached the highest branch! Add a favorite little compliment here later."
      }
    ],

    // 5 interactive foreground wildflowers
    flowers: [
      {
        title: "Morning Buttercup",
        text: "[Editable flower note 1] A little yellow bloom swaying in the breeze just for you."
      },
      {
        title: "Chamomile Daisy",
        text: "[Editable flower note 2] Simple, calm, and quietly bright — add a tiny personal note here."
      },
      {
        title: "Meadow Periwinkle",
        text: "[Editable flower note 3] Wishing you soft skies and an unhurried afternoon."
      },
      {
        title: "Blush Blossom",
        text: "[Editable flower note 4] Small petals, small reminders that you are thought of warmly."
      },
      {
        title: "Sunny Daisy",
        text: "[Editable flower note 5] Thank you for being patient while I put this little world together."
      }
    ],

    // 3 fluttering butterflies
    butterflies: [
      {
        title: "Lemon Butterfly",
        text: "[Editable butterfly note 1] You caught a daydream drifting across the hillside!"
      },
      {
        title: "Sky-Wing Butterfly",
        text: "[Editable butterfly note 2] A tiny floating reminder to smile softly today."
      },
      {
        title: "Apricot Butterfly",
        text: "[Editable butterfly note 3] Even the smallest wings carry warm wishes across the meadow."
      }
    ],

    // Rustic wooden meadow signpost
    signpost: {
      title: "Welcome to the Meadow",
      text: "There is no rush here. Look up to the paper airplane for a letter, sit by the picnic blanket for songs and your diary, or tap the grumpy wooden sign if you want to bonk my cartoon face.",
      footer: "Psst — try tapping the apples, flowers, butterflies, and picnic basket too."
    },

    // Special final message tucked inside the picnic basket
    picnicBasket: {
      title: "Tucked Inside the Picnic Basket",
      text: "[Editable final picnic basket message] Thank you for wandering through this little world I made for you. Replace this placeholder later with your warm final note — a sweet closing surprise waiting inside the basket.",
      signature: "— Saved just for you"
    }
  }
};
