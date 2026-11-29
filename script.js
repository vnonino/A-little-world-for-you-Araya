/**
 * ============================================================================
 * A LITTLE WORLD FOR ARAYA — INTERACTIVE EXPERIENCE ENGINE
 * ============================================================================
 * Vanilla JS architecture:
 *   - All personal text & playlist items come from data/content.js (WORLD_CONTENT)
 *   - Physical 3D Storybook opening, manual page turning & cinematic transition
 *   - Layered Countryside homepage with parallax, swinging/falling apples,
 *     swaying wildflowers, organic butterflies, and physically grounded objects
 *   - Four complete features: Apology Letter, Punch My Face, Our Little Playlist
 *     (with graceful missing-audio Preview Mode), and Your Little Diary (localStorage)
 */

(function () {
  "use strict";

  const CONTENT = window.WORLD_CONTENT;
  if (!CONTENT) {
    console.error("WORLD_CONTENT not found. Ensure data/content.js loads before script.js.");
    return;
  }

  /* ==========================================================================
     1. GLOBAL STATE & PREFERENCES
     ========================================================================== */
  const STORAGE_KEYS = {
    diaryEntries: "araya_little_world_diary_v1",
    diarySeeded: "araya_little_world_diary_seeded_v1",
    reducedMotion: "araya_little_world_reduced_motion",
    soundEnabled: "araya_little_world_sound",
  };

  const state = {
    phase: "storybook", // 'storybook' | 'transition' | 'countryside' | 'feature'
    activeFeature: null, // 'letter' | 'punch' | 'playlist' | 'diary'
    introCompleted: false,

    // Storybook state
    currentSpread: 0, // 0 = closed, 1..4 = chapters 1..4, 5 = The Last Chapter
    totalSpreads: CONTENT.chapters.length, // 5
    isBookAnimating: false,
    isTransitioning: false,

    // Preferences
    soundEnabled: true,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    showHints: false,

    // Meadow state
    hasInteractedInMeadow: false,
    fallenApples: new Set(),

    // Punch game state
    punchCount: 0,
    recentPunchTimes: [],
    punchResetMoodTimer: null,

    // Playlist state ("this year, 2026" — opens on featured track Oceans & Engines)
    trackIndex: (window.PLAYLIST_DATA && Number.isInteger(window.PLAYLIST_DATA.initialTrackIndex))
      ? window.PLAYLIST_DATA.initialTrackIndex
      : 0,
    isPlaying: false,
    activeSideFilter: "all", // 'all' | 'A' | 'B'
    pendingAutoPlay: false,
    trackAvailability: {}, // { [trackId]: 'checking' | 'playable' | 'unavailable' }
    trackDurations: {},    // { [trackId]: seconds }
    volume: 0.8,
    isMuted: false,

    // Diary state
    diaryEntries: [],
    selectedMood: CONTENT.diary.moods[0].id,
    editingEntryId: null,
  };

  /* ==========================================================================
     2. GENTLE WEB AUDIO SOUND ENGINE (Zero missing sound-file errors)
     ========================================================================== */
  const SoundFX = (() => {
    let ctx = null;

    function getCtx() {
      if (!state.soundEnabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    // Soft textured paper page-turn rustle
    function playPageTurn() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const duration = 0.24;
      const bufferSize = Math.floor(c.sampleRate * duration);
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.22;
      }
      const noise = c.createBufferSource();
      noise.buffer = buffer;

      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + duration);
      filter.Q.value = 0.9;

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      noise.start(now);
    }

    // Warm storybook chime (for notes, discoveries, gentle accents)
    function playChime(baseFreq = 523.25) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [baseFreq, baseFreq * 1.25].forEach((freq, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.0001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.075, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.65);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.7);
      });
    }

    // Luminous gentle chord for Scene 4 cinematic portal transition
    function playPortalBloom() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const notes = [329.63, 392.0, 493.88, 659.25]; // E4 G4 B4 E5 soft warm wash
      notes.forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.linearRampToValueAtTime(0.055, now + idx * 0.14 + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 2.1);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 2.2);
      });
    }

    // Playful soft cartoon boop/bonk for Punch My Face
    function playBonk() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.19);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    }

    // Soft woody tap when an apple lands on the grass
    function playAppleDrop() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(78, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    return {
      playPageTurn,
      playChime,
      playPortalBloom,
      playBonk,
      playAppleDrop,
    };
  })();

  /* ==========================================================================
     3. UTILITY HELPERS
     ========================================================================== */
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function formatFriendlyDate(date = new Date()) {
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 760px)").matches;
  }

  /* ==========================================================================
     4. AMBIENT STORYBOOK DUST PARTICLES (Lightweight Canvas)
     ========================================================================== */
  const DustParticles = (() => {
    let rafId = null;
    let particles = [];
    const canvas = $("dust-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function seed() {
      particles = [];
      const count = 28;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 1.1 + Math.random() * 2.2,
          vx: (Math.random() - 0.35) * 0.22,
          vy: -0.08 - Math.random() * 0.2,
          alpha: 0.16 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function tick(t) {
      if (!ctx || state.phase !== "storybook" || state.reducedMotion) {
        stop();
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.0006 + p.phase) * 0.12;
        p.y += p.vy;
        if (p.y < -10) p.y = canvas.height + 10;
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        const glowAlpha = p.alpha * (0.65 + 0.35 * Math.sin(t * 0.0018 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 246, 214, ${glowAlpha.toFixed(3)})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!canvas || !ctx || state.reducedMotion) return;
      resize();
      if (!particles.length) seed();
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    window.addEventListener("resize", () => {
      if (state.phase === "storybook") resize();
    });

    return { start, stop };
  })();

  /* ==========================================================================
     5. ACT I — PHYSICAL 3D STORYBOOK ENGINE (Scenes 1, 2, 3)
     ========================================================================== */
  function buildStorybookDOM() {
    document.title = CONTENT.site.pageTitle;
    $("open-book-text").textContent = CONTENT.site.openBookPrompt;
    $("btn-skip-intro").textContent = CONTENT.site.skipIntroLabel;
    $("back-meadow-label").textContent = CONTENT.site.returnToMeadowLabel;

    const leavesContainer = $("storybook-leaves");
    const chapters = CONTENT.chapters; // 5 chapters (4 regular + The Last Chapter)
    const leafCount = chapters.length + 1; // 6 leaves: 0..5

    leavesContainer.innerHTML = "";

    for (let i = 0; i < leafCount; i++) {
      const leaf = document.createElement("div");
      leaf.className = "leaf";
      leaf.dataset.leaf = String(i);
      leaf.style.zIndex = String(leafCount - i + 10);

      const front = document.createElement("div");
      front.className = "leaf-face leaf-front";

      const back = document.createElement("div");
      back.className = "leaf-face leaf-back";

      // FRONT FACE CONTENT
      if (i === 0) {
        // Hardcover Front Cover
        front.classList.add("leaf-cover-front");
        front.innerHTML = `
          <div class="cover-spine-groove" aria-hidden="true"></div>
          <div class="cover-light-sheen" aria-hidden="true"></div>
          <div class="cover-title-plate">
            <svg class="cover-ornament" viewBox="0 0 60 18" fill="none" aria-hidden="true">
              <path d="M4 9 C16 9 24 4 30 9 C36 4 44 9 56 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
              <circle cx="30" cy="9" r="2.2" fill="currentColor"/>
            </svg>
            <h1 class="cover-title">${escapeHtml(CONTENT.site.bookTitle)}</h1>
            <div class="cover-rule" aria-hidden="true"></div>
            <p class="cover-subtitle">${escapeHtml(CONTENT.site.bookSubtitle)}</p>
          </div>
        `;
        front.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.currentSpread === 0) goToSpread(1);
        });
      } else {
        // Right Page of Spread i (Chapter i - 1)
        const chap = chapters[i - 1];
        const isLast = Boolean(chap.isFinal);
        const proseHtml = chap.paragraphs
          .map((p) => `<p class="${isLast ? "final-quote" : ""}">${escapeHtml(p)}</p>`)
          .join("");

        if (isLast) {
          front.innerHTML = `
            <div class="page-inner page-text-inner page-final-text">
              <div class="chapter-header-block">
                <span class="chapter-numeral">Final Page</span>
                <h2 class="chapter-heading">${escapeHtml(chap.title)}</h2>
                <div class="chapter-divider" aria-hidden="true"></div>
              </div>
              <div class="chapter-prose">
                ${proseHtml}
                ${chap.subtext ? `<p class="final-subtext">${escapeHtml(chap.subtext)}</p>` : ""}
              </div>
              <div class="last-page-trigger-wrap">
                <button type="button" class="turn-last-page-btn js-turn-last-page">
                  <span>${escapeHtml(CONTENT.site.lastPageAction)}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              <div class="page-corner-curl" aria-hidden="true"></div>
            </div>
          `;
          front.addEventListener("click", (e) => {
            e.stopPropagation();
            if (state.currentSpread === state.totalSpreads) {
              triggerCinematicTransition();
            }
          });
        } else {
          front.innerHTML = `
            <div class="page-inner page-text-inner">
              <div class="chapter-header-block">
                <span class="chapter-numeral">${escapeHtml(chap.numeral)}</span>
                <h2 class="chapter-heading">${escapeHtml(chap.title)}</h2>
                <div class="chapter-divider" aria-hidden="true"></div>
              </div>
              <div class="chapter-prose">
                ${proseHtml}
              </div>
              <div class="page-footer-row">
                <span>${i}</span>
                <span class="page-turn-cue">Turn page →</span>
              </div>
              <div class="page-corner-curl" aria-hidden="true"></div>
            </div>
          `;
          front.addEventListener("click", (e) => {
            e.stopPropagation();
            if (state.currentSpread === i) {
              goToSpread(i + 1);
            }
          });
        }
      }

      // BACK FACE CONTENT (Left Page of Spread i + 1)
      if (i < chapters.length) {
        const nextChap = chapters[i];
        const isFinalArt = Boolean(nextChap.isFinal);
        const motesHtml = isFinalArt
          ? `<div class="final-sparkle-layer" aria-hidden="true">
              <span class="final-mote" style="left:28%;bottom:24%;--dur:4.6s;--delay:0s;"></span>
              <span class="final-mote" style="left:46%;bottom:36%;--dur:5.4s;--delay:1.1s;"></span>
              <span class="final-mote" style="left:64%;bottom:30%;--dur:4.9s;--delay:2.2s;"></span>
              <span class="final-mote" style="left:55%;bottom:54%;--dur:5.8s;--delay:0.6s;"></span>
              <span class="final-mote" style="left:38%;bottom:58%;--dur:4.3s;--delay:1.7s;"></span>
            </div>`
          : "";

        back.innerHTML = `
          <div class="page-inner page-art-inner ${isFinalArt ? "page-final-art" : ""}" title="Click to turn back">
            <div class="page-art-frame">
              <img class="chapter-illustration" src="${nextChap.illustration}" alt="${escapeHtml(nextChap.illustrationAlt)}" draggable="false">
            </div>
            ${motesHtml}
            ${nextChap.caption ? `<p class="chapter-caption">${escapeHtml(nextChap.caption)}</p>` : ""}
          </div>
        `;
        back.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.currentSpread === i + 1) {
            goToSpread(i);
          }
        });
      } else {
        // Back of the final turning leaf (soft warm cream-gold glow as it turns open)
        back.innerHTML = `
          <div class="page-inner" style="background: radial-gradient(circle at 80% 50%, #fffdf4, #faf0d4);"></div>
        `;
      }

      leaf.appendChild(front);
      leaf.appendChild(back);
      leavesContainer.appendChild(leaf);
    }

    // Build chapter pagination dots
    const dotsWrap = $("book-chapter-dots");
    dotsWrap.innerHTML = "";
    chapters.forEach((chap, idx) => {
      const spreadIdx = idx + 1;
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `chapter-dot ${chap.isFinal ? "is-final-dot" : ""}`;
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Go to ${chap.title}`);
      dot.dataset.spread = String(spreadIdx);
      dot.addEventListener("click", () => goToSpread(spreadIdx));
      dotsWrap.appendChild(dot);
    });

    // Also render mobile adaptive storybook view
    renderMobileStorybook(false);
    updateBookControlsUI();
  }

  function goToSpread(targetSpread) {
    if (state.isBookAnimating || state.isTransitioning) return;
    const clamped = Math.max(0, Math.min(state.totalSpreads, targetSpread));
    if (clamped === state.currentSpread) return;

    state.isBookAnimating = true;
    SoundFX.playPageTurn();

    const prevSpread = state.currentSpread;
    state.currentSpread = clamped;

    const storybook = $("storybook");
    storybook.dataset.spread = String(clamped);
    storybook.dataset.state = clamped === 0 ? "closed" : "open";

    const leaves = Array.from(document.querySelectorAll(".leaf"));
    const leafCount = leaves.length;

    // Update leaf transforms & dynamic turning z-index so pages never clip
    const minMoving = Math.min(prevSpread, clamped);
    const maxMoving = Math.max(prevSpread, clamped) - 1;

    leaves.forEach((leaf, idx) => {
      const shouldBeFlipped = idx < clamped;
      const isMoving = idx >= minMoving && idx <= maxMoving;

      if (isMoving) {
        leaf.classList.add("is-turning");
        // Stagger moving leaves slightly if jumping across multiple chapters
        const dist = clamped > prevSpread ? idx - minMoving : maxMoving - idx;
        leaf.style.zIndex = String(35 - dist);
      } else {
        leaf.classList.remove("is-turning");
        leaf.style.zIndex = shouldBeFlipped ? String(idx + 1) : String(leafCount - idx + 10);
      }

      leaf.classList.toggle("flipped", shouldBeFlipped);
    });

    // Mobile single-page animated turn
    renderMobileStorybook(true);
    updateBookControlsUI();

    const lockMs = state.reducedMotion ? 220 : 920;
    window.setTimeout(() => {
      // Settle final stacking z-index cleanly after turn finishes
      leaves.forEach((leaf, idx) => {
        leaf.classList.remove("is-turning");
        const isFlipped = idx < state.currentSpread;
        leaf.style.zIndex = isFlipped ? String(idx + 1) : String(leafCount - idx + 10);
      });
      state.isBookAnimating = false;
    }, lockMs);
  }

  function renderMobileStorybook(animateTurn) {
    const mobileHost = $("mobile-storybook");
    if (!mobileHost) return;

    const renderNow = () => {
      if (state.currentSpread === 0) {
        mobileHost.innerHTML = `
          <div class="mobile-book-card is-cover" id="mobile-cover-card" role="button" tabindex="0" aria-label="Open storybook">
            <div class="cover-title-plate">
              <h1 class="cover-title">${escapeHtml(CONTENT.site.bookTitle)}</h1>
              <div class="cover-rule" aria-hidden="true"></div>
              <p class="cover-subtitle">${escapeHtml(CONTENT.site.bookSubtitle)}</p>
            </div>
          </div>
        `;
        const coverCard = $("mobile-cover-card");
        coverCard.addEventListener("click", () => goToSpread(1));
        coverCard.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            goToSpread(1);
          }
        });
      } else {
        const chap = CONTENT.chapters[state.currentSpread - 1];
        const isLast = Boolean(chap.isFinal);
        const proseHtml = chap.paragraphs
          .map((p) => `<p class="${isLast ? "final-quote" : ""}">${escapeHtml(p)}</p>`)
          .join("");

        mobileHost.innerHTML = `
          <div class="mobile-book-card">
            <div class="mobile-page-content">
              <span class="chapter-numeral">${escapeHtml(chap.numeral)}</span>
              <h2 class="chapter-heading">${escapeHtml(chap.title)}</h2>
              <img class="chapter-illustration" src="${chap.illustration}" alt="${escapeHtml(chap.illustrationAlt)}" draggable="false">
              <div class="chapter-prose">
                ${proseHtml}
                ${chap.subtext ? `<p class="final-subtext">${escapeHtml(chap.subtext)}</p>` : ""}
              </div>
              ${
                isLast
                  ? `<button type="button" class="turn-last-page-btn" id="mobile-turn-last-btn">${escapeHtml(CONTENT.site.lastPageAction)} →</button>`
                  : `<span class="page-turn-cue" style="font-size:0.9rem;">Page ${state.currentSpread} of ${state.totalSpreads - 1}</span>`
              }
            </div>
          </div>
        `;
        if (isLast) {
          $("mobile-turn-last-btn").addEventListener("click", triggerCinematicTransition);
        }
      }
    };

    if (animateTurn && isMobileViewport() && !state.reducedMotion) {
      const existing = mobileHost.querySelector(".mobile-book-card");
      if (existing) {
        existing.classList.add("turning-out");
        window.setTimeout(renderNow, 290);
        return;
      }
    }
    renderNow();
  }

  function updateBookControlsUI() {
    const isClosed = state.currentSpread === 0;
    const isLast = state.currentSpread === state.totalSpreads;

    $("book-closed-prompt").classList.toggle("hidden", !isClosed);
    $("book-controls").classList.toggle("hidden", isClosed);

    $("btn-prev-page").disabled = state.currentSpread <= 0;
    const nextBtn = $("btn-next-page");
    if (isLast) {
      nextBtn.querySelector("span").textContent = "Enter Meadow";
      nextBtn.setAttribute("aria-label", CONTENT.site.lastPageAction);
    } else {
      nextBtn.querySelector("span").textContent = "Next Page";
      nextBtn.setAttribute("aria-label", "Turn to next page");
    }

    document.querySelectorAll(".chapter-dot").forEach((dot) => {
      const active = Number(dot.dataset.spread) === state.currentSpread;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  }

  /* ==========================================================================
     6. ACT II — CINEMATIC TRANSITION (Scene 4: Book → Countryside)
     ========================================================================== */
  function spawnPortalPetals() {
    const container = $("portal-petals");
    container.innerHTML = "";
    if (state.reducedMotion) return;

    const palette = ["#FFFDF6", "#F7DC80", "#F3C3BA", "#C7D2EC", "#FCECC4"];
    const count = 22;

    for (let i = 0; i < count; i++) {
      const petal = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      petal.setAttribute("viewBox", "0 0 24 24");
      petal.classList.add("portal-petal");

      const size = 12 + Math.random() * 14;
      petal.style.width = `${size}px`;
      petal.style.height = `${size}px`;
      petal.style.left = `${34 + Math.random() * 32}%`;
      petal.style.top = `${38 + Math.random() * 28}%`;

      const dx = (Math.random() - 0.5) * 320;
      const dy = -120 - Math.random() * 260;
      const rot = (Math.random() - 0.5) * 280;
      petal.style.setProperty("--dx", `${dx.toFixed(0)}px`);
      petal.style.setProperty("--dy", `${dy.toFixed(0)}px`);
      petal.style.setProperty("--rot", `${rot.toFixed(0)}deg`);
      petal.style.setProperty("--dur", `${(1.9 + Math.random() * 1.1).toFixed(2)}s`);
      petal.style.setProperty("--delay", `${(0.15 + Math.random() * 0.65).toFixed(2)}s`);

      const color = palette[i % palette.length];
      const isMote = i % 3 === 0;
      petal.innerHTML = isMote
        ? `<circle cx="12" cy="12" r="5" fill="${color}" opacity="0.88"/>`
        : `<path d="M12 2 C18 7 19 16 12 22 C5 16 6 7 12 2 Z" fill="${color}" stroke="#8E755B" stroke-width="0.6" opacity="0.9"/>`;

      container.appendChild(petal);
    }
  }

  function triggerCinematicTransition() {
    if (state.isTransitioning || state.isBookAnimating) return;
    state.isTransitioning = true;
    state.phase = "transition";

    SoundFX.playPageTurn();
    SoundFX.playPortalBloom();

    // Hide Skip Intro cleanly during transition
    $("btn-skip-intro").classList.add("hidden");
    $("book-controls").classList.add("hidden");

    // 1. Slowly turn the final page (leaf 5) revealing the golden light center
    const lastLeaf = document.querySelector(`.leaf[data-leaf="${state.totalSpreads}"]`);
    if (lastLeaf) {
      lastLeaf.classList.add("is-final-turning", "is-turning");
      lastLeaf.style.zIndex = "45";
      lastLeaf.classList.add("flipped");
    }

    // 2. Bloom warm golden-ivory light & float petals gently outward
    const portal = $("transition-portal");
    spawnPortalPetals();
    portal.classList.remove("hidden");
    // Force layout reflow so animation restarts reliably on revisit
    void portal.offsetWidth;
    portal.classList.add("is-playing");

    const zoomDelay = state.reducedMotion ? 150 : 480;
    const revealDelay = state.reducedMotion ? 550 : 1480;
    const finishDelay = state.reducedMotion ? 950 : 2950;

    // 3. Camera slowly moves toward the light emerging from the book
    window.setTimeout(() => {
      $("storybook-stage").classList.add("entering-portal");
    }, zoomDelay);

    // 4. Warm golden light transitions naturally into the soft blue sky & countryside
    window.setTimeout(() => {
      enterCountryside({ fromTransition: true });
    }, revealDelay);

    // 5. Clean up portal overlay after countryside settles
    window.setTimeout(() => {
      portal.classList.remove("is-playing");
      portal.classList.add("hidden");
      $("storybook-stage").classList.add("hidden");
      $("storybook-stage").classList.remove("entering-portal");
      DustParticles.stop();
      state.isTransitioning = false;
    }, finishDelay);
  }

  function enterCountryside({ fromTransition = false } = {}) {
    state.introCompleted = true;
    state.phase = "countryside";
    state.activeFeature = null;

    document.body.classList.remove("phase-storybook", "phase-feature");
    document.body.classList.add("phase-countryside");

    if (!fromTransition) {
      $("storybook-stage").classList.add("hidden");
      DustParticles.stop();
    }

    // Close any open feature views
    document.querySelectorAll(".feature-view").forEach((v) => v.classList.add("hidden"));

    // Update subtle HUD
    $("btn-skip-intro").classList.add("hidden");
    $("btn-back-meadow").classList.add("hidden");
    $("meadow-title-mark").classList.remove("hidden");
    $("btn-hud-music").classList.remove("hidden");

    const world = $("countryside-world");
    world.classList.remove("hidden");

    // Trigger staggered arrival animation when entering from the book
    if (fromTransition && !state.reducedMotion) {
      world.classList.add("just-arrived");
      window.setTimeout(() => world.classList.remove("just-arrived"), 1900);
    }

    requestAnimationFrame(() => {
      world.classList.add("is-visible");
    });

    // Center mobile horizontal viewport gently between the sunlit apple tree, signpost & picnic
    if (isMobileViewport()) {
      const vp = $("meadow-viewport");
      const maxScroll = vp.scrollWidth - vp.clientWidth;
      if (maxScroll > 0) {
        vp.scrollLeft = Math.round(maxScroll * 0.36);
      }
      $("mobile-pan-hint").classList.remove("hidden");
    }

    ButterflyEngine.start();
  }

  function revisitStorybook() {
    if (state.isTransitioning) return;
    closeSettingsPopover();
    closeMeadowNote();

    // Hide countryside & any open features
    document.querySelectorAll(".feature-view").forEach((v) => v.classList.add("hidden"));
    const world = $("countryside-world");
    world.classList.remove("is-visible");
    world.classList.add("hidden");
    ButterflyEngine.stop();

    // Restore picked apples gently back onto the apple tree for a fresh revisit
    state.fallenApples.clear();
    document.querySelectorAll(".tree-apple").forEach((apple) => {
      apple.classList.remove("is-falling", "has-fallen", "just-landed");
    });

    // Reset book cleanly back to closed cover
    state.currentSpread = 0;
    state.phase = "storybook";
    state.activeFeature = null;
    state.isBookAnimating = false;

    const storybook = $("storybook");
    storybook.dataset.spread = "0";
    storybook.dataset.state = "closed";

    const leaves = Array.from(document.querySelectorAll(".leaf"));
    leaves.forEach((leaf, idx) => {
      leaf.classList.remove("flipped", "is-turning", "is-final-turning");
      leaf.style.zIndex = String(leaves.length - idx + 10);
    });

    renderMobileStorybook(false);
    updateBookControlsUI();

    $("storybook-stage").classList.remove("hidden", "entering-portal");
    $("btn-skip-intro").classList.remove("hidden");
    $("btn-back-meadow").classList.add("hidden");
    $("meadow-title-mark").classList.add("hidden");
    $("btn-hud-music").classList.add("hidden");

    document.body.classList.remove("phase-countryside", "phase-feature");
    document.body.classList.add("phase-storybook");
    DustParticles.start();
  }

  /* ==========================================================================
     7. ACT III — ILLUSTRATED COUNTRYSIDE INTERACTIONS & LIVING DETAILS
     ========================================================================== */
  function buildCountrysideDetails() {
    // Sync object hover labels & accessible aria-labels from data/content.js
    const objs = CONTENT.countrysideObjects;
    const mapObj = (id, data) => {
      const el = $(id);
      if (!el || !data) return;
      el.setAttribute("aria-label", data.ariaLabel);
      const whisper = el.querySelector(".object-whisper");
      if (whisper) whisper.textContent = data.label;
    };

    mapObj("obj-paper-airplane", objs.paperAirplane);
    mapObj("obj-punch-sign", objs.punchSign);
    mapObj("obj-vinyl-album", objs.vinylAlbum);
    mapObj("obj-diary-notebook", objs.diaryNotebook);
    mapObj("obj-picnic-basket", objs.picnicBasket);
    mapObj("obj-meadow-signpost", objs.meadowSignpost);

    // 1. Place 6 individual interactive apples onto the leafy branches of the apple tree
    //    Each apple has its own gentle swing cadence and natural grass landing spot.
    const appleCoords = [
      { left: 22, top: 31, dur: 4.3, delay: 0.0, rot: -24, dropTop: 86, dropDx: -10 },
      { left: 40, top: 18, dur: 5.1, delay: -1.4, rot: 18, dropTop: 90, dropDx: -6 },
      { left: 58, top: 24, dur: 3.9, delay: -2.2, rot: -18, dropTop: 85, dropDx: 8 },
      { left: 73, top: 36, dur: 4.9, delay: -0.7, rot: 26, dropTop: 88, dropDx: 10 },
      { left: 31, top: 44, dur: 5.5, delay: -3.1, rot: 16, dropTop: 84, dropDx: -4 },
      { left: 52, top: 40, dur: 4.6, delay: -1.9, rot: -22, dropTop: 91, dropDx: 4 },
    ];

    const applesHost = $("tree-apples-container");
    applesHost.innerHTML = "";

    CONTENT.hiddenMessages.apples.forEach((appleMsg, idx) => {
      const pos = appleCoords[idx % appleCoords.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tree-apple";
      btn.id = `meadow-apple-${idx + 1}`;
      btn.style.left = `${pos.left}%`;
      btn.style.top = `${pos.top}%`;
      btn.style.setProperty("--swing-dur", `${pos.dur}s`);
      btn.style.setProperty("--swing-delay", `${pos.delay}s`);
      btn.style.setProperty("--fall-rot", `${pos.rot}deg`);
      btn.style.setProperty("--drop-top", `${pos.dropTop}%`);
      btn.style.setProperty("--drop-dx", `${pos.dropDx}px`);
      btn.setAttribute("aria-label", `Pick ${appleMsg.title} from the apple tree`);
      btn.innerHTML = `
        <span class="apple-grass-shadow" aria-hidden="true"></span>
        <img src="assets/objects/apple.svg" alt="" draggable="false">
        <span class="object-whisper">${escapeHtml(appleMsg.title)}</span>
      `;

      btn.addEventListener("click", () => handleAppleClick(btn, idx, appleMsg));
      applesHost.appendChild(btn);
    });

    // 2. Place 5 interactive swaying foreground wildflowers safely inside every viewport
    const flowerSpecs = [
      { left: "6.5%", bottom: "3.5%", src: "assets/objects/flower-buttercup.svg", dur: 4.2, delay: -0.4 },
      { left: "21%", bottom: "2.4%", src: "assets/objects/flower-daisy.svg", dur: 5.1, delay: -2.1 },
      { left: "36.5%", bottom: "2.9%", src: "assets/objects/flower-periwinkle.svg", dur: 4.6, delay: -1.2 },
      { left: "73.5%", bottom: "3.2%", src: "assets/objects/flower-blush.svg", dur: 5.4, delay: -3.0 },
      { left: "87.5%", bottom: "2.8%", src: "assets/objects/flower-daisy.svg", dur: 4.4, delay: -0.8 },
    ];

    const flowersHost = $("interactive-flowers");
    flowersHost.innerHTML = "";

    CONTENT.hiddenMessages.flowers.forEach((flowerMsg, idx) => {
      const spec = flowerSpecs[idx % flowerSpecs.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "meadow-flower";
      btn.id = `meadow-flower-${idx + 1}`;
      btn.style.left = spec.left;
      btn.style.bottom = spec.bottom;
      btn.style.setProperty("--sway-dur", `${spec.dur}s`);
      btn.style.setProperty("--sway-delay", `${spec.delay}s`);
      btn.setAttribute("aria-label", `Discover note hidden in ${flowerMsg.title}`);
      btn.innerHTML = `
        <img src="${spec.src}" alt="" draggable="false">
        <span class="object-whisper">${escapeHtml(flowerMsg.title)}</span>
      `;

      btn.addEventListener("click", () => {
        markMeadowInteracted();
        SoundFX.playChime(587.33 + idx * 35);
        openMeadowNote({
          ornamentHtml: `<img src="${spec.src}" alt="">`,
          title: flowerMsg.title,
          body: flowerMsg.text,
        });
      });
      flowersHost.appendChild(btn);
    });

    // 3. Wire environmental discovery objects (Signpost & Picnic Basket)
    $("obj-meadow-signpost").addEventListener("click", () => {
      markMeadowInteracted();
      SoundFX.playChime(440);
      const sp = CONTENT.hiddenMessages.signpost;
      openMeadowNote({
        ornamentHtml: `<img src="assets/objects/meadow-signpost.svg" alt="">`,
        title: sp.title,
        body: sp.text,
        footer: sp.footer,
      });
    });

    $("obj-picnic-basket").addEventListener("click", () => {
      markMeadowInteracted();
      SoundFX.playChime(523.25);
      const pb = CONTENT.hiddenMessages.picnicBasket;
      openMeadowNote({
        ornamentHtml: `<img src="assets/objects/picnic-basket.png" alt="">`,
        title: pb.title,
        body: pb.text,
        footer: pb.signature,
      });
    });

    // 4. Wire the 4 Main Integrated Features
    $("obj-paper-airplane").addEventListener("click", handlePaperAirplaneClick);
    $("obj-punch-sign").addEventListener("click", () => openFeature("punch"));
    $("obj-vinyl-album").addEventListener("click", () => openFeature("playlist"));
    $("obj-diary-notebook").addEventListener("click", () => openFeature("diary"));

    // 5. Build the 3 Organic Butterflies
    ButterflyEngine.init();
  }

  function handleAppleClick(btn, idx, appleMsg) {
    markMeadowInteracted();
    if (btn.classList.contains("is-falling")) return;

    if (state.fallenApples.has(idx)) {
      // Already landed on the grass — re-open its hidden message warmly
      SoundFX.playChime(554.37);
      openMeadowNote({
        ornamentHtml: `<img src="assets/objects/apple.svg" alt="">`,
        title: appleMsg.title,
        body: appleMsg.text,
      });
      return;
    }

    // Animate natural drop to the grass below the tree
    state.fallenApples.add(idx);
    btn.classList.add("is-falling");
    SoundFX.playPageTurn();

    const dropMs = state.reducedMotion ? 160 : 840;
    window.setTimeout(() => {
      btn.classList.remove("is-falling");
      btn.classList.add("has-fallen");
      if (!state.reducedMotion) {
        btn.classList.add("just-landed");
        window.setTimeout(() => btn.classList.remove("just-landed"), 450);
      }
      SoundFX.playAppleDrop();
      SoundFX.playChime(493.88 + idx * 24);
      openMeadowNote({
        ornamentHtml: `<img src="assets/objects/apple.svg" alt="">`,
        title: appleMsg.title,
        body: appleMsg.text,
      });
    }, dropMs);
  }

  function handlePaperAirplaneClick() {
    if (state.isTransitioning) return;
    markMeadowInteracted();
    const plane = $("obj-paper-airplane");
    if (plane.classList.contains("is-flying-to-letter")) return;

    SoundFX.playChime(659.25);

    if (state.reducedMotion) {
      openFeature("letter");
      return;
    }

    state.isTransitioning = true;
    plane.classList.add("is-flying-to-letter");

    window.setTimeout(() => {
      openFeature("letter");
      plane.classList.remove("is-flying-to-letter");
      state.isTransitioning = false;
    }, 960);
  }

  function markMeadowInteracted() {
    if (state.hasInteractedInMeadow) return;
    state.hasInteractedInMeadow = true;
    $("meadow-arrival-whisper").classList.add("is-faded");
    $("mobile-pan-hint").classList.add("hidden");
  }

  function openMeadowNote({ ornamentHtml, title, body, footer = "" }) {
    $("meadow-note-ornament").innerHTML = ornamentHtml || "";
    $("meadow-note-title").textContent = title;
    $("meadow-note-body").textContent = body;

    const footerEl = $("meadow-note-footer");
    if (footer) {
      footerEl.textContent = footer;
      footerEl.classList.remove("hidden");
    } else {
      footerEl.classList.add("hidden");
    }

    $("meadow-note-backdrop").classList.remove("hidden");
    $("btn-close-meadow-note").focus();
  }

  function closeMeadowNote() {
    $("meadow-note-backdrop").classList.add("hidden");
  }

  /* ==========================================================================
     8. ORGANIC BUTTERFLY FLIGHT ENGINE (Non-mechanical harmonic flight paths)
     ========================================================================== */
  const ButterflyEngine = (() => {
    let rafId = null;
    let butterflies = [];
    let paused = false;

    const specs = [
      { wingColor: "#F6DC84", accent: "#E3B252", cx: 39, cy: 48, rx: 14, ry: 9, fx: 0.00028, fy: 0.00043, phase: 0.2, flap: "0.31s" },
      { wingColor: "#C5D2EC", accent: "#8FA4CC", cx: 68, cy: 37, rx: 13, ry: 8, fx: 0.00024, fy: 0.00037, phase: 2.3, flap: "0.37s" },
      { wingColor: "#F4C4AE", accent: "#D99277", cx: 52, cy: 62, rx: 15, ry: 7, fx: 0.00031, fy: 0.00049, phase: 4.5, flap: "0.34s" },
    ];

    function makeSvg(wingColor, accent) {
      return `
        <svg class="butterfly-svg" viewBox="0 0 36 30" fill="none" aria-hidden="true">
          <g class="butterfly-wing-left">
            <path d="M18 14 C12 4 2 4 3 12 C4 17 11 18 18 16 Z" fill="${wingColor}" stroke="#685240" stroke-width="1.2"/>
            <path d="M18 16 C12 17 7 22 10 26 C14 28 17 23 18 18 Z" fill="${accent}" opacity="0.88" stroke="#685240" stroke-width="1.1"/>
          </g>
          <g class="butterfly-wing-right">
            <path d="M18 14 C24 4 34 4 33 12 C32 17 25 18 18 16 Z" fill="${wingColor}" stroke="#685240" stroke-width="1.2"/>
            <path d="M18 16 C24 17 29 22 26 26 C22 28 19 23 18 18 Z" fill="${accent}" opacity="0.88" stroke="#685240" stroke-width="1.1"/>
          </g>
          <path d="M18 10 L18 22" stroke="#5A4535" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M18 11 C16 7 14 6 13 6 M18 11 C20 7 22 6 23 6" stroke="#5A4535" stroke-width="1" stroke-linecap="round"/>
        </svg>
      `;
    }

    function init() {
      const host = $("meadow-butterflies");
      host.innerHTML = "";
      butterflies = [];

      CONTENT.hiddenMessages.butterflies.forEach((msg, idx) => {
        const s = specs[idx % specs.length];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "meadow-butterfly";
        btn.id = `meadow-butterfly-${idx + 1}`;
        btn.style.left = `${s.cx}%`;
        btn.style.top = `${s.cy}%`;
        btn.style.setProperty("--flap-dur", s.flap);
        btn.setAttribute("aria-label", `Catch the ${msg.title} to read a tiny note`);
        btn.innerHTML = `
          ${makeSvg(s.wingColor, s.accent)}
          <span class="object-whisper">${escapeHtml(msg.title)}</span>
        `;

        btn.addEventListener("click", () => {
          markMeadowInteracted();
          SoundFX.playChime(659.25 + idx * 45);
          openMeadowNote({
            ornamentHtml: makeSvg(s.wingColor, s.accent),
            title: msg.title,
            body: msg.text,
          });
        });

        host.appendChild(btn);
        butterflies.push({
          el: btn,
          svg: btn.querySelector(".butterfly-svg"),
          spec: s,
          lastX: s.cx,
        });
      });
    }

    function tick(now) {
      if (state.phase !== "countryside" || state.reducedMotion || paused) {
        stop();
        return;
      }
      for (const b of butterflies) {
        const s = b.spec;
        // Organic non-repetitive harmonic path
        const x = s.cx + Math.sin(now * s.fx + s.phase) * s.rx + Math.cos(now * s.fx * 1.7 + s.phase) * 3.5;
        const y = s.cy + Math.cos(now * s.fy + s.phase) * s.ry + Math.sin(now * s.fy * 0.65) * 3;
        const facing = x >= b.lastX ? 1 : -1;
        const tilt = (x - b.lastX) * 14;
        b.lastX = x;

        b.el.style.left = `${x.toFixed(2)}%`;
        b.el.style.top = `${y.toFixed(2)}%`;
        if (b.svg) {
          b.svg.style.transform = `scaleX(${facing}) rotate(${Math.max(-14, Math.min(14, tilt)).toFixed(1)}deg)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (state.reducedMotion) return;
      paused = false;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    return { init, start, stop };
  })();

  /* ==========================================================================
     9. SUBTLE MOUSE PARALLAX FOR LAYERED COUNTRYSIDE
     ========================================================================== */
  function initParallax() {
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    const layers = Array.from(document.querySelectorAll(".scene-layer"));

    window.addEventListener(
      "mousemove",
      (e) => {
        if (state.phase !== "countryside" || state.reducedMotion || isMobileViewport()) return;
        targetX = (e.clientX / window.innerWidth - 0.5) * -22;
        targetY = (e.clientY / window.innerHeight - 0.5) * -12;
      },
      { passive: true }
    );

    function animateParallax() {
      if (state.phase === "countryside" && !state.reducedMotion && !isMobileViewport()) {
        currX += (targetX - currX) * 0.06;
        currY += (targetY - currY) * 0.06;
        for (const layer of layers) {
          const depth = parseFloat(layer.dataset.depth || "0.5");
          layer.style.setProperty("--px", `${(currX * depth).toFixed(2)}px`);
          layer.style.setProperty("--py", `${(currY * depth).toFixed(2)}px`);
        }
      }
      requestAnimationFrame(animateParallax);
    }
    requestAnimationFrame(animateParallax);
  }

  /* ==========================================================================
     10. FEATURE NAVIGATION (NEVER replays the storybook opening)
     ========================================================================== */
  function openFeature(featureKey) {
    closeSettingsPopover();
    closeMeadowNote();

    state.phase = "feature";
    state.activeFeature = featureKey;

    document.body.classList.remove("phase-countryside");
    document.body.classList.add("phase-feature");
    ButterflyEngine.stop();

    document.querySelectorAll(".feature-view").forEach((v) => v.classList.add("hidden"));
    const targetEl = $(`feature-${featureKey}`);
    if (targetEl) {
      targetEl.classList.remove("hidden");
      targetEl.scrollTop = 0;
    }

    // Show Back to Meadow button in subtle top-left corner
    $("btn-back-meadow").classList.remove("hidden");
    $("meadow-title-mark").classList.add("hidden");
    $("btn-hud-music").classList.toggle("hidden", featureKey === "playlist");

    if (featureKey === "diary") {
      $("diary-today-date").textContent = formatFriendlyDate();
    } else if (featureKey === "playlist") {
      requestAnimationFrame(() => {
        const list = $("playlist-tracklist");
        const activeRow = list ? list.querySelector(".tracklist-row.is-active") : null;
        if (list && activeRow) {
          list.scrollTop = Math.max(0, activeRow.offsetTop - list.offsetTop - list.clientHeight / 2 + activeRow.clientHeight / 2);
        }
      });
    }
  }

  function returnToMeadow() {
    if (state.phase !== "feature") return;
    SoundFX.playPageTurn();
    enterCountryside({ fromTransition: false });
  }

  /* ==========================================================================
     11. FEATURE A — APOLOGY LETTER HYDRATION (Connected Multi-Page Stationery)
     ========================================================================== */
  function initApologyLetter() {
    const letter = CONTENT.apologyLetter;
    const stackHost = $("letter-pages-stack");
    if (!letter || !stackHost) return;

    const botanicalChamomileTL = `
      <svg class="stationery-botanical botanical-tl" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M18 102 C28 72 52 44 92 22" stroke="#7A9462" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M40 74 C28 62 24 48 28 38 C39 42 46 54 40 74 Z" fill="#B2C794" opacity="0.62" stroke="#6B7F56" stroke-width="1"/>
        <path d="M58 52 C70 50 82 54 89 62 C78 68 65 65 58 52 Z" fill="#B9CE9D" opacity="0.58" stroke="#6B7F56" stroke-width="1"/>
        <g transform="translate(88 24)">
          <ellipse cx="0" cy="-9" rx="3.4" ry="8" fill="#FFFDF8" stroke="#7A624E" stroke-width="0.9"/>
          <ellipse cx="8" cy="-3" rx="8" ry="3.4" transform="rotate(-18 8 -3)" fill="#FFFDF8" stroke="#7A624E" stroke-width="0.9"/>
          <ellipse cx="5" cy="7" rx="3.4" ry="8" transform="rotate(-35 5 7)" fill="#FFFDF8" stroke="#7A624E" stroke-width="0.9"/>
          <ellipse cx="-5" cy="7" rx="3.4" ry="8" transform="rotate(35 -5 7)" fill="#FFFDF8" stroke="#7A624E" stroke-width="0.9"/>
          <ellipse cx="-8" cy="-3" rx="8" ry="3.4" transform="rotate(18 -8 -3)" fill="#FFFDF8" stroke="#7A624E" stroke-width="0.9"/>
          <circle cx="0" cy="0" r="4.5" fill="#F0CD6E" stroke="#7A624E" stroke-width="0.9"/>
        </g>
      </svg>`;

    const botanicalLeafTR = `
      <svg class="stationery-botanical botanical-tr" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M100 18 C82 42 62 58 34 70" stroke="#7A9462" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M78 44 C86 56 84 68 75 74 C67 66 67 54 78 44 Z" fill="#B6CB9A" opacity="0.58" stroke="#6B7F56" stroke-width="1"/>
        <path d="M58 56 C52 44 54 32 62 26 C70 34 69 47 58 56 Z" fill="#C0D3A5" opacity="0.54" stroke="#6B7F56" stroke-width="1"/>
        <circle cx="34" cy="70" r="5" fill="#C4CEE8" opacity="0.72" stroke="#7A624E" stroke-width="0.9"/>
        <circle cx="34" cy="70" r="2" fill="#F2D071"/>
      </svg>`;

    const botanicalBlossomBL = `
      <svg class="stationery-botanical botanical-bl" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M18 100 C36 78 58 62 84 52" stroke="#7A9462" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M44 74 C36 62 36 50 44 43 C53 50 54 63 44 74 Z" fill="#B2C794" opacity="0.58" stroke="#6B7F56" stroke-width="1"/>
        <circle cx="84" cy="52" r="6.5" fill="#F6D87B" opacity="0.76" stroke="#7A624E" stroke-width="0.95"/>
        <circle cx="84" cy="52" r="2.5" fill="#DF9F46"/>
      </svg>`;

    const botanicalBlushBR = `
      <svg class="stationery-botanical botanical-br" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <path d="M102 18 C90 48 66 76 26 98" stroke="#7A9462" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M78 48 C90 60 94 74 90 84 C79 80 72 68 78 48 Z" fill="#B2C794" opacity="0.62" stroke="#6B7F56" stroke-width="1"/>
        <circle cx="34" cy="92" r="7" fill="#F4C3BA" opacity="0.76" stroke="#7A624E" stroke-width="1"/>
        <circle cx="34" cy="92" r="2.8" fill="#F2D071"/>
      </svg>`;

    const waxSealSvg = `
      <div class="letter-wax-seal" aria-hidden="true">
        <svg viewBox="0 0 70 70" fill="none">
          <path d="M35 6 C46 5 57 12 61 23 C66 34 62 49 52 57 C42 65 26 65 17 56 C7 47 5 32 10 21 C15 10 24 7 35 6 Z" fill="#A9BE96" stroke="#6E825E" stroke-width="1.6"/>
          <circle cx="35" cy="35" r="20" fill="none" stroke="#89A077" stroke-width="1.2" opacity="0.8"/>
          <path d="M35 47 C35 37 36 29 40 23" stroke="#5D704E" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M35 38 C29 35 26 30 27 26 C32 28 35 32 35 38 Z" fill="#7D946C"/>
          <circle cx="41" cy="23" r="4.5" fill="#FAF4E6" stroke="#5D704E" stroke-width="1"/>
          <circle cx="41" cy="23" r="1.8" fill="#E6C367"/>
        </svg>
      </div>`;

    const cornerDecor = [
      botanicalChamomileTL,
      botanicalLeafTR,
      botanicalBlossomBL,
      botanicalBlushBR,
    ];

    const pages = Array.isArray(letter.pages)
      ? letter.pages
      : [{ numeral: "i", paragraphs: letter.paragraphs || [] }];

    stackHost.innerHTML = pages
      .map((sheet, idx) => {
        const isFirst = idx === 0;
        const paragraphsHtml = (sheet.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join("");

        const closingHtml = sheet.closingLine
          ? `
            <footer class="letter-closing-block">
              <p class="letter-closing-line">${escapeHtml(sheet.closingLine)}</p>
              ${waxSealSvg}
            </footer>`
          : "";

        return `
          <article class="stationery-sheet" aria-label="Letter page ${escapeHtml(sheet.numeral || String(idx + 1))}">
            <div class="stationery-fold-line fold-top" aria-hidden="true"></div>
            <div class="stationery-fold-line fold-bottom" aria-hidden="true"></div>
            ${cornerDecor[idx % cornerDecor.length]}
            ${isFirst && letter.salutation ? `<h1 class="letter-salutation">${escapeHtml(letter.salutation)}</h1>` : ""}
            <div class="letter-body">
              ${paragraphsHtml}
            </div>
            ${closingHtml}
            <div class="letter-page-footer" aria-hidden="true">
              <span class="letter-page-numeral">${escapeHtml(sheet.numeral || String(idx + 1))}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ==========================================================================
     12. FEATURE B — PUNCH MY FACE MINI-GAME
     ========================================================================== */
  function initPunchGame() {
    const pg = CONTENT.punchGame;
    $("punch-title").textContent = pg.title;
    $("punch-subtitle").textContent = pg.subtitle;
    $("punch-hint").textContent = pg.hint;
    $("punch-message").textContent = pg.idleMessage;
    $("btn-punch-reset").textContent = pg.replayLabel;

    const targetBtn = $("btn-punch-target");
    const avatarWrap = $("creator-avatar-wrap");
    const fxLayer = $("punch-fx-layer");
    const popWords = ["Bonk!", "Boop!", "Poof!", "Oops!", "Squish!", "Hey!"];

    function triggerPunch(clientX, clientY) {
      state.punchCount += 1;
      $("punch-count").textContent = String(state.punchCount);
      SoundFX.playBonk();

      // Track recent punches for funny dizzy combo reaction
      const now = Date.now();
      state.recentPunchTimes.push(now);
      state.recentPunchTimes = state.recentPunchTimes.filter((t) => now - t < 1300);

      // Compute directional recoil from click point
      const rect = targetBtn.getBoundingClientRect();
      const relX = typeof clientX === "number" ? clientX - rect.left : rect.width * 0.5;
      const relY = typeof clientY === "number" ? clientY - rect.top : rect.height * 0.45;
      const hitClass =
        relX < rect.width * 0.42
          ? "hit-left"
          : relX > rect.width * 0.58
          ? "hit-right"
          : "hit-center";

      // Update funny expression & playful progression details
      const isDizzyCombo = state.recentPunchTimes.length >= 3;
      avatarWrap.dataset.mood = isDizzyCombo ? "dizzy" : "bonked";

      avatarWrap.classList.remove("hit-left", "hit-right", "hit-center");
      void avatarWrap.offsetWidth;
      avatarWrap.classList.add(hitClass);

      if (state.punchCount >= 3) avatarWrap.classList.add("blush-mid");
      if (state.punchCount >= 7) avatarWrap.classList.add("blush-high");
      if (state.punchCount >= 5) $("char-bandaid").classList.remove("hidden");
      if (state.punchCount >= 10) $("char-surrender-flag").classList.remove("hidden");

      // Pick contextual humorous message
      const msg = pg.messages[(state.punchCount - 1) % pg.messages.length];
      $("punch-message").textContent = msg;

      // Spawn comic impact pop at click point
      if (!state.reducedMotion) {
        const ring = document.createElement("span");
        ring.className = "punch-ring-burst";
        ring.style.left = `${relX}px`;
        ring.style.top = `${relY}px`;
        fxLayer.appendChild(ring);

        const jitterX = (Math.random() - 0.5) * 68;
        const jitterY = (Math.random() - 0.5) * 40 - 16;
        const word = document.createElement("span");
        word.className = "punch-pop-word";
        word.textContent = popWords[state.punchCount % popWords.length];
        word.style.left = `${Math.max(30, Math.min(rect.width - 30, relX + jitterX))}px`;
        word.style.top = `${Math.max(26, Math.min(rect.height - 26, relY + jitterY))}px`;
        fxLayer.appendChild(word);

        window.setTimeout(() => {
          ring.remove();
          word.remove();
        }, 800);
      }

      // Release recoil spring & settle into apologetic puppy eyes or idle
      window.setTimeout(() => {
        avatarWrap.classList.remove("hit-left", "hit-right", "hit-center");
      }, 190);

      clearTimeout(state.punchResetMoodTimer);
      state.punchResetMoodTimer = window.setTimeout(() => {
        avatarWrap.dataset.mood = state.punchCount >= 4 ? "puppy" : "idle";
      }, 1150);
    }

    targetBtn.addEventListener("click", (e) => {
      // Keyboard Enter/Space sends clientX === 0
      const hasPointer = e.clientX !== 0 || e.clientY !== 0;
      triggerPunch(hasPointer ? e.clientX : undefined, hasPointer ? e.clientY : undefined);
    });

    $("btn-punch-reset").addEventListener("click", () => {
      clearTimeout(state.punchResetMoodTimer);
      state.punchCount = 0;
      state.recentPunchTimes = [];
      $("punch-count").textContent = "0";
      $("punch-message").textContent = pg.resetMessage;
      avatarWrap.classList.remove("blush-mid", "blush-high", "hit-left", "hit-right", "hit-center");
      $("char-bandaid").classList.add("hidden");
      $("char-surrender-flag").classList.add("hidden");
      avatarWrap.dataset.mood = "laugh";
      SoundFX.playChime(587.33);

      state.punchResetMoodTimer = window.setTimeout(() => {
        avatarWrap.dataset.mood = "idle";
      }, 2200);
    });
  }

  /* ==========================================================================
     13. FEATURE C — OUR LITTLE PLAYLIST ("this year, 2026" — 34-Track Vinyl)
         Plays local audio tracks directly on the vintage vinyl turntable
         (currently Track #16: happy endings do exist — PRYVT) and provides
         warm YouTube listening links for tracks without local audio files yet
         so visitors never hit errors or get stuck.
     ========================================================================== */
  function initPlaylist() {
    const pl = window.PLAYLIST_DATA || CONTENT.playlist;
    if (!pl || !Array.isArray(pl.tracks) || !pl.tracks.length) return;

    const tracks = pl.tracks;
    const themes = pl.sleeveThemes || {};
    const featuredIndex = Number.isInteger(pl.initialTrackIndex)
      ? Math.max(0, Math.min(tracks.length - 1, pl.initialTrackIndex))
      : 0;

    function hasLocalAudio(track) {
      return Boolean(track && track.audioSrc && track.audioSrc.trim());
    }

    function getYoutubeUrl(track) {
      if (track && track.youtubeUrl && track.youtubeUrl.trim()) {
        return track.youtubeUrl.trim();
      }
      const query = `${track ? track.title : ""} ${track ? track.artist : ""}`.trim();
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    }

    const firstLocalIndex = tracks.findIndex((t) => hasLocalAudio(t));

    const audio = $("playlist-audio");
    const stage = $("turntable-stage");
    const sleeveEl = $("album-sleeve");
    const coverImg = $("playlist-cover-img");
    const sleeveWash = $("sleeve-wash-tint");
    const sleeveNum = $("sleeve-track-num");
    const sleeveEdition = $("sleeve-edition-tag");
    const centerLabel = $("vinyl-center-label");
    const labelCode = $("vinyl-label-code");

    const availabilityBadge = $("track-availability-badge");
    const featuredPill = $("track-featured-pill");
    const jumpFeaturedBtn = $("btn-jump-featured");
    const jumpLocalBtn = $("btn-jump-local");
    const localJumpLabel = $("local-jump-label");
    const noteCard = $("track-note-card");
    const noteText = $("track-note");
    const ytPanel = $("youtube-listen-panel");
    const ytCopy = $("youtube-listen-copy");
    const ytBtn = $("btn-open-youtube");
    const statusBanner = $("audio-status-banner");
    const progressWrap = $("progress-wrap");
    const progressSlider = $("audio-progress");
    const volumeSlider = $("audio-volume");
    const playBtn = $("btn-track-play");
    const listEl = $("playlist-tracklist");

    $("playlist-album-title").textContent = pl.title || "this year, 2026";
    $("playlist-album-subtitle").textContent = pl.subtitle || `${tracks.length} tracks`;
    if (pl.spotifyUrl && $("playlist-spotify-link")) {
      $("playlist-spotify-link").href = pl.spotifyUrl;
    }

    // Show quick shortcut chip to the first locally playable track when available
    if (firstLocalIndex >= 0 && jumpLocalBtn && localJumpLabel) {
      const localTrack = tracks[firstLocalIndex];
      localJumpLabel.textContent = `Play here: ${localTrack.title}`;
      jumpLocalBtn.classList.remove("hidden");
    }

    audio.volume = state.volume;
    volumeSlider.value = String(state.volume);

    let loadToken = 0;

    function padNum(n) {
      return n < 10 ? `0${n}` : String(n);
    }

    function getTrackAvailability(track) {
      if (!hasLocalAudio(track)) return "youtube";
      return state.trackAvailability[track.id] || "checking";
    }

    function updatePlayingVisuals(playing) {
      state.isPlaying = playing;
      stage.dataset.playing = String(playing);
      $("icon-play").classList.toggle("hidden", playing);
      $("icon-pause").classList.toggle("hidden", !playing);
      playBtn.setAttribute("aria-label", playing ? "Pause song" : "Play song");
      $("btn-hud-music").classList.toggle("is-playing", playing);
    }

    function updateAvailabilityUI(track) {
      const status = getTrackAvailability(track);
      const isPlayable = status === "playable";
      const isYoutubeOnly = status === "youtube";
      const ytUrl = getYoutubeUrl(track);

      stage.dataset.playable = String(isPlayable);
      playBtn.classList.toggle("is-awaiting-audio", !isPlayable);
      progressWrap.classList.toggle("is-disabled", !isPlayable);
      progressSlider.disabled = !isPlayable;

      ytBtn.href = ytUrl;
      ytBtn.setAttribute("aria-label", `Listen to ${track.title} by ${track.artist} on YouTube`);

      availabilityBadge.classList.remove("is-playable", "is-youtube", "is-unavailable", "is-checking");

      if (isPlayable) {
        availabilityBadge.classList.add("is-playable");
        availabilityBadge.textContent = state.isPlaying ? "Now playing" : "Ready to play locally";
        playBtn.setAttribute("title", state.isPlaying ? "Pause" : "Play on turntable");
        ytPanel.classList.add("hidden");
        statusBanner.classList.add("hidden");
        const dur = state.trackDurations[track.id] || audio.duration;
        if (Number.isFinite(dur) && dur > 0) {
          $("time-duration").textContent = formatTime(dur);
        }
      } else if (status === "checking") {
        availabilityBadge.classList.add("is-checking");
        availabilityBadge.textContent = "Loading local audio…";
        playBtn.setAttribute("title", "Loading local audio…");
        ytPanel.classList.add("hidden");
        statusBanner.classList.add("hidden");
        $("time-duration").textContent = "—:——";
      } else if (isYoutubeOnly) {
        availabilityBadge.classList.add("is-youtube");
        availabilityBadge.textContent = "Listen via YouTube";
        playBtn.setAttribute("title", "Open this song on YouTube");
        playBtn.setAttribute("aria-label", `Listen to ${track.title} on YouTube`);
        $("time-current").textContent = "0:00";
        $("time-duration").textContent = "—:——";
        progressSlider.value = "0";
        ytCopy.textContent = "No local audio file for this song yet — open it directly on YouTube to listen.";
        ytPanel.classList.remove("hidden");
        statusBanner.classList.add("hidden");
      } else {
        // Fallback if a configured local file couldn't be loaded — still offer YouTube smoothly!
        availabilityBadge.classList.add("is-unavailable");
        availabilityBadge.textContent = "Local file unavailable · Open on YouTube";
        playBtn.setAttribute("title", "Open this song on YouTube");
        $("time-current").textContent = "0:00";
        $("time-duration").textContent = "—:——";
        progressSlider.value = "0";
        ytCopy.textContent = "Couldn't load the local audio file — you can still listen on YouTube below.";
        ytPanel.classList.remove("hidden");
        statusBanner.innerHTML = `
          Local file <code>${escapeHtml(track.audioSrc)}</code> was not found. Place it in <code>assets/music/</code> or listen via YouTube above.
        `;
        statusBanner.classList.remove("hidden");
      }

      renderTracklist();
    }

    function applySleeveArtwork(track) {
      const theme = themes[track.sleeveTheme] || themes["golden-meadow"] || {};
      const imgSrc = track.coverArt || theme.artwork || pl.defaultCoverArt || "assets/objects/album-cover.jpg";

      if (!state.reducedMotion) {
        sleeveEl.classList.add("is-changing");
        window.setTimeout(() => sleeveEl.classList.remove("is-changing"), 240);
      }

      coverImg.src = imgSrc;
      coverImg.alt = `${track.title} by ${track.artist} — illustrated vinyl sleeve`;
      sleeveWash.style.background = track.coverArt ? "none" : (theme.tint || "none");
      sleeveNum.textContent = `No. ${padNum(track.number)}`;
      sleeveEdition.textContent = track.featured
        ? "Featured Pressing"
        : hasLocalAudio(track)
        ? "Turntable Pressing"
        : (theme.editionTag || `Side ${track.side}`);

      if (theme.labelBg) centerLabel.style.background = theme.labelBg;
      if (theme.labelBorder) centerLabel.style.borderColor = theme.labelBorder;
      labelCode.textContent = `${track.side}·${padNum(track.number)}`;
    }

    function renderTracklist() {
      listEl.innerHTML = "";
      let lastSideShown = null;

      tracks.forEach((track, idx) => {
        if (state.activeSideFilter !== "all" && track.side !== state.activeSideFilter) {
          return;
        }

        // Delicate Side A / Side B divider when viewing the full 34-track collection
        if (state.activeSideFilter === "all" && track.side !== lastSideShown) {
          lastSideShown = track.side;
          const divider = document.createElement("li");
          divider.className = "playlist-side-divider";
          divider.setAttribute("aria-hidden", "true");
          divider.textContent =
            track.side === "A"
              ? "Side A — Tracks 01 to 17"
              : "Side B — Tracks 18 to 34";
          listEl.appendChild(divider);
        }

        const isActive = idx === state.trackIndex;
        const isLocal = hasLocalAudio(track);
        const avail = state.trackAvailability[track.id];

        const li = document.createElement("li");
        li.className = `tracklist-row ${isActive ? "is-active" : ""}`;
        li.dataset.trackIndex = String(idx);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tracklist-item-btn";
        btn.dataset.trackIndex = String(idx);
        btn.setAttribute("aria-current", isActive ? "true" : "false");
        btn.innerHTML = `
          <span class="tracklist-left">
            <span class="tracklist-idx">${padNum(track.number)}</span>
            <span class="tracklist-text">
              <span class="tracklist-name">${escapeHtml(track.title)}</span>
              <span class="tracklist-artist">${escapeHtml(track.artist)}</span>
            </span>
          </span>
        `;

        btn.addEventListener("click", () => {
          if (idx === state.trackIndex && isLocal && avail !== "unavailable") {
            if (state.isPlaying) {
              pauseCurrentTrack();
            } else {
              playCurrentTrack();
            }
            return;
          }
          const shouldAutoPlay = isLocal && state.isPlaying;
          selectTrack(idx, { autoPlay: shouldAutoPlay, scrollIntoView: false });
        });

        const rightWrap = document.createElement("span");
        rightWrap.className = "tracklist-right";

        if (track.featured) {
          const star = document.createElement("span");
          star.className = "tracklist-star";
          star.title = "Featured track";
          star.setAttribute("aria-label", "Featured track");
          star.textContent = "✦";
          rightWrap.appendChild(star);
        }

        if (isLocal && avail !== "unavailable") {
          const pill = document.createElement("span");
          const playingNow = isActive && state.isPlaying && avail === "playable";
          pill.className = `tracklist-local-pill ${playingNow ? "is-playing" : ""}`;
          pill.textContent = playingNow
            ? "♪ Playing"
            : state.trackDurations[track.id]
            ? `♪ ${formatTime(state.trackDurations[track.id])}`
            : "♪ Local Audio";
          rightWrap.appendChild(pill);
        } else {
          const ytLink = document.createElement("a");
          ytLink.className = "tracklist-yt-link";
          ytLink.href = getYoutubeUrl(track);
          ytLink.target = "_blank";
          ytLink.rel = "noopener noreferrer";
          ytLink.setAttribute("aria-label", `Listen to ${track.title} by ${track.artist} on YouTube`);
          ytLink.textContent = "YouTube ↗";
          rightWrap.appendChild(ytLink);
        }

        li.appendChild(btn);
        li.appendChild(rightWrap);
        listEl.appendChild(li);
      });
    }

    function nudgeYoutubePanel() {
      ytPanel.classList.remove("is-nudged");
      void ytPanel.offsetWidth;
      ytPanel.classList.add("is-nudged");
      window.setTimeout(() => ytPanel.classList.remove("is-nudged"), 650);
    }

    function ensureSideVisibleForTrack(track) {
      if (state.activeSideFilter !== "all" && track.side !== state.activeSideFilter) {
        state.activeSideFilter = "all";
        document.querySelectorAll(".side-tab").forEach((tab) => {
          const active = tab.dataset.side === "all";
          tab.classList.toggle("is-active", active);
          tab.setAttribute("aria-selected", String(active));
        });
      }
    }

    function selectTrack(index, { autoPlay = false, scrollIntoView = true } = {}) {
      if (!tracks.length) return;
      loadToken += 1;
      const currentToken = loadToken;

      audio.pause();
      updatePlayingVisuals(false);

      state.trackIndex = ((index % tracks.length) + tracks.length) % tracks.length;
      const track = tracks[state.trackIndex];
      const isLocal = hasLocalAudio(track);
      state.pendingAutoPlay = isLocal ? autoPlay : false;

      // Update turntable sleeve, vinyl label & track info immediately
      applySleeveArtwork(track);

      $("track-number-badge").textContent = `Track ${padNum(track.number)} of ${tracks.length} · Side ${track.side}`;
      featuredPill.classList.toggle("hidden", !track.featured);
      jumpFeaturedBtn.classList.toggle("is-current", state.trackIndex === featuredIndex);
      if (jumpLocalBtn && firstLocalIndex >= 0) {
        jumpLocalBtn.classList.toggle("is-current", state.trackIndex === firstLocalIndex);
      }

      $("track-title").textContent = track.title;
      $("track-artist").textContent = track.artist;

      if (track.note && track.note.trim()) {
        noteText.textContent = track.note;
        noteCard.classList.remove("hidden");
      } else {
        noteCard.classList.add("hidden");
      }

      $("time-current").textContent = "0:00";
      progressSlider.value = "0";

      // Do NOT force local files on tracks without audioSrc — use YouTube cleanly!
      if (!isLocal) {
        state.trackAvailability[track.id] = "youtube";
        audio.removeAttribute("src");
        updateAvailabilityUI(track);
      } else {
        if (!state.trackAvailability[track.id] || state.trackAvailability[track.id] === "youtube") {
          state.trackAvailability[track.id] = "checking";
        }
        updateAvailabilityUI(track);

        audio.dataset.loadToken = String(currentToken);
        audio.src = encodeURI(track.audioSrc);
        audio.load();
      }

      if (scrollIntoView) {
        requestAnimationFrame(() => {
          const activeRow = listEl.querySelector(".tracklist-row.is-active");
          if (activeRow) {
            const top = activeRow.offsetTop - listEl.offsetTop;
            const bottom = top + activeRow.clientHeight;
            if (top < listEl.scrollTop) {
              listEl.scrollTop = top;
            } else if (bottom > listEl.scrollTop + listEl.clientHeight) {
              listEl.scrollTop = bottom - listEl.clientHeight;
            }
          }
        });
      }
    }

    function playCurrentTrack() {
      const track = tracks[state.trackIndex];
      if (!track) return;

      const status = getTrackAvailability(track);
      if (!hasLocalAudio(track) || status === "youtube" || status === "unavailable") {
        // Open YouTube smoothly without getting stuck or throwing audio errors
        updatePlayingVisuals(false);
        nudgeYoutubePanel();
        window.open(getYoutubeUrl(track), "_blank", "noopener,noreferrer");
        return;
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            state.trackAvailability[track.id] = "playable";
            updatePlayingVisuals(true);
            updateAvailabilityUI(track);
          })
          .catch(() => {
            if (audio.error || audio.readyState === 0) {
              state.trackAvailability[track.id] = "unavailable";
            }
            updatePlayingVisuals(false);
            updateAvailabilityUI(track);
            nudgeYoutubePanel();
          });
      }
    }

    function pauseCurrentTrack() {
      state.pendingAutoPlay = false;
      audio.pause();
      updatePlayingVisuals(false);
      const track = tracks[state.trackIndex];
      if (track) updateAvailabilityUI(track);
    }

    // Real HTML5 Audio Lifecycle Listeners (for local audio tracks)
    audio.addEventListener("loadedmetadata", () => {
      if (Number(audio.dataset.loadToken) !== loadToken) return;
      const track = tracks[state.trackIndex];
      if (!track || !hasLocalAudio(track)) return;

      state.trackAvailability[track.id] = "playable";
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        state.trackDurations[track.id] = audio.duration;
      }
      updateAvailabilityUI(track);

      if (state.pendingAutoPlay) {
        state.pendingAutoPlay = false;
        playCurrentTrack();
      }
    });

    audio.addEventListener("timeupdate", () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      $("time-current").textContent = formatTime(audio.currentTime);
      progressSlider.value = String((audio.currentTime / audio.duration) * 100);
    });

    audio.addEventListener("ended", () => {
      updatePlayingVisuals(false);
      const nextIndex = (state.trackIndex + 1) % tracks.length;
      if (hasLocalAudio(tracks[nextIndex])) {
        selectTrack(nextIndex, { autoPlay: true, scrollIntoView: true });
      } else {
        // Stay cleanly on the finished local track at 0:00 rather than getting stuck
        audio.currentTime = 0;
        $("time-current").textContent = "0:00";
        progressSlider.value = "0";
        const curr = tracks[state.trackIndex];
        if (curr) updateAvailabilityUI(curr);
      }
    });

    audio.addEventListener("error", () => {
      if (Number(audio.dataset.loadToken) !== loadToken) return;
      const track = tracks[state.trackIndex];
      if (!track || !hasLocalAudio(track)) return;
      state.pendingAutoPlay = false;
      state.trackAvailability[track.id] = "unavailable";
      updatePlayingVisuals(false);
      updateAvailabilityUI(track);
    });

    // Transport Controls
    playBtn.addEventListener("click", () => {
      if (state.isPlaying) {
        pauseCurrentTrack();
      } else {
        playCurrentTrack();
      }
    });

    $("btn-track-prev").addEventListener("click", () => {
      const targetIdx = (state.trackIndex - 1 + tracks.length) % tracks.length;
      selectTrack(targetIdx, { autoPlay: state.isPlaying && hasLocalAudio(tracks[targetIdx]), scrollIntoView: true });
    });

    $("btn-track-next").addEventListener("click", () => {
      const targetIdx = (state.trackIndex + 1) % tracks.length;
      selectTrack(targetIdx, { autoPlay: state.isPlaying && hasLocalAudio(tracks[targetIdx]), scrollIntoView: true });
    });

    jumpFeaturedBtn.addEventListener("click", () => {
      ensureSideVisibleForTrack(tracks[featuredIndex]);
      selectTrack(featuredIndex, { autoPlay: false, scrollIntoView: true });
    });

    if (jumpLocalBtn && firstLocalIndex >= 0) {
      jumpLocalBtn.addEventListener("click", () => {
        ensureSideVisibleForTrack(tracks[firstLocalIndex]);
        if (state.trackIndex === firstLocalIndex) {
          if (!state.isPlaying) playCurrentTrack();
          return;
        }
        selectTrack(firstLocalIndex, { autoPlay: true, scrollIntoView: true });
      });
    }

    // Side A / Side B / All Vinyl Tabs
    document.querySelectorAll(".side-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.activeSideFilter = tab.dataset.side || "all";
        document.querySelectorAll(".side-tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        renderTracklist();
      });
    });

    progressSlider.addEventListener("input", () => {
      const track = tracks[state.trackIndex];
      if (!track || getTrackAvailability(track) !== "playable") return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        const pct = parseFloat(progressSlider.value) / 100;
        audio.currentTime = pct * audio.duration;
        $("time-current").textContent = formatTime(audio.currentTime);
      }
    });

    volumeSlider.addEventListener("input", () => {
      const val = parseFloat(volumeSlider.value);
      state.volume = val;
      state.isMuted = val === 0;
      audio.volume = val;
      audio.muted = state.isMuted;
    });

    $("btn-volume-mute").addEventListener("click", () => {
      state.isMuted = !state.isMuted;
      audio.muted = state.isMuted;
      volumeSlider.value = state.isMuted ? "0" : String(state.volume || 0.8);
    });

    // Initialize directly on the featured track: #6 Oceans & Engines — NIKI
    selectTrack(featuredIndex, { autoPlay: false, scrollIntoView: false });
  }

  /* ==========================================================================
     14. FEATURE D — YOUR LITTLE DIARY (localStorage CRUD + Botanical Moods)
     ========================================================================== */
  function initDiary() {
    const d = CONTENT.diary;
    $("diary-title").textContent = d.title;
    $("diary-subtitle").textContent = d.subtitle;
    $("diary-privacy-note").textContent = d.privacyNote;
    $("diary-today-date").textContent = formatFriendlyDate();

    const moodIcons = {
      sunny: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`,
      peaceful: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 20V9M12 14c-4-1-6-4-6-8 4 0 6 2 6 6M12 12c4-1 6-4 6-8-4 0-6 2-6 6"/></svg>`,
      cozy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 10h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-5z"/><path d="M16 11h2a2 2 0 1 1 0 4h-2M8 6c0-1 1-1.5 1-2.5M12 6c0-1 1-1.5 1-2.5"/></svg>`,
      thoughtful: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M19 15a7 7 0 1 1-7-10 5.5 5.5 0 0 0 7 10z"/></svg>`,
      rainy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 15a4 4 0 0 1 1-7.8A5 5 0 0 1 17 9a3.5 3.5 0 0 1 .5 6H6z"/><path d="M9 19l-1 2M14 19l-1 2"/></svg>`,
      grateful: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 7.6 4 4 0 0 1 19 10.5C19 15.6 12 20 12 20z"/></svg>`,
    };

    // Build Mood Chips
    const moodHost = $("diary-mood-selector");
    function renderMoodChips() {
      moodHost.innerHTML = "";
      d.moods.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `mood-chip ${state.selectedMood === m.id ? "is-selected" : ""}`;
        btn.setAttribute("aria-pressed", String(state.selectedMood === m.id));
        btn.innerHTML = `${moodIcons[m.id] || ""}<span>${escapeHtml(m.label)}</span>`;
        btn.addEventListener("click", () => {
          state.selectedMood = m.id;
          renderMoodChips();
        });
        moodHost.appendChild(btn);
      });
    }

    function loadEntriesFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.diaryEntries);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.diaryEntries = parsed;
            return;
          }
        }
        // Seed starter preview entry once on first visit
        const alreadySeeded = localStorage.getItem(STORAGE_KEYS.diarySeeded);
        if (!alreadySeeded && d.starterEntry) {
          state.diaryEntries = [
            {
              ...d.starterEntry,
              createdAt: Date.now(),
            },
          ];
          localStorage.setItem(STORAGE_KEYS.diarySeeded, "1");
          saveEntriesToStorage();
        } else {
          state.diaryEntries = [];
        }
      } catch (_err) {
        state.diaryEntries = [];
      }
    }

    function saveEntriesToStorage() {
      try {
        localStorage.setItem(STORAGE_KEYS.diaryEntries, JSON.stringify(state.diaryEntries));
      } catch (_err) {
        showDiaryFeedback("Note kept in this session (browser storage appears unavailable).");
      }
    }

    function showDiaryFeedback(message) {
      const fb = $("diary-form-feedback");
      fb.textContent = message;
      fb.classList.remove("hidden");
      clearTimeout(fb._timer);
      fb._timer = window.setTimeout(() => fb.classList.add("hidden"), 2800);
    }

    function resetDiaryForm() {
      state.editingEntryId = null;
      $("diary-form-mode").textContent = "New Page";
      $("diary-today-date").textContent = formatFriendlyDate();
      $("diary-entry-title").value = "";
      $("diary-entry-body").value = "";
      $("btn-diary-save").textContent = "Save Page";
      $("btn-diary-cancel-edit").classList.add("hidden");
      state.selectedMood = d.moods[0].id;
      renderMoodChips();
    }

    function startEditEntry(entry) {
      state.editingEntryId = entry.id;
      $("diary-form-mode").textContent = "Editing Page";
      $("diary-today-date").textContent = entry.dateLabel;
      $("diary-entry-title").value = entry.title === "Untitled Page" ? "" : entry.title;
      $("diary-entry-body").value = entry.body;
      state.selectedMood = entry.mood || d.moods[0].id;
      renderMoodChips();
      $("btn-diary-save").textContent = "Update Page";
      $("btn-diary-cancel-edit").classList.remove("hidden");
      $("diary-entry-body").focus();
    }

    function deleteEntry(id) {
      state.diaryEntries = state.diaryEntries.filter((e) => e.id !== id);
      if (state.editingEntryId === id) {
        resetDiaryForm();
      }
      saveEntriesToStorage();
      renderEntries();
      SoundFX.playPageTurn();
    }

    function renderEntries() {
      const list = $("diary-entries-list");
      const count = state.diaryEntries.length;
      $("diary-entry-count").textContent = count === 1 ? "1 page" : `${count} pages`;

      if (!count) {
        list.innerHTML = `<p class="diary-empty-state">${escapeHtml(d.emptyState)}</p>`;
        return;
      }

      list.innerHTML = "";
      state.diaryEntries.forEach((entry) => {
        const moodObj = d.moods.find((m) => m.id === entry.mood) || d.moods[0];
        const card = document.createElement("article");
        card.className = "diary-entry-card";
        card.innerHTML = `
          <div class="entry-card-top">
            <span class="entry-card-date">${escapeHtml(entry.dateLabel)}</span>
            <span class="entry-card-mood">${escapeHtml(moodObj.label)}</span>
          </div>
          <h3 class="entry-card-title">${escapeHtml(entry.title || "Untitled Page")}</h3>
          <p class="entry-card-body">${escapeHtml(entry.body)}</p>
          <div class="entry-card-actions">
            <button type="button" class="entry-mini-btn js-entry-edit">Edit</button>
            <button type="button" class="entry-mini-btn entry-mini-btn-danger js-entry-delete">Delete</button>
            <span class="entry-confirm-inline hidden">
              Remove this page?
              <button type="button" class="entry-mini-btn entry-mini-btn-danger js-confirm-yes">Yes</button>
              <button type="button" class="entry-mini-btn js-confirm-no">Keep</button>
            </span>
          </div>
        `;

        card.querySelector(".js-entry-edit").addEventListener("click", () => startEditEntry(entry));

        const delBtn = card.querySelector(".js-entry-delete");
        const confirmSpan = card.querySelector(".entry-confirm-inline");
        delBtn.addEventListener("click", () => {
          delBtn.classList.add("hidden");
          confirmSpan.classList.remove("hidden");
        });
        card.querySelector(".js-confirm-no").addEventListener("click", () => {
          confirmSpan.classList.add("hidden");
          delBtn.classList.remove("hidden");
        });
        card.querySelector(".js-confirm-yes").addEventListener("click", () => deleteEntry(entry.id));

        list.appendChild(card);
      });
    }

    $("diary-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const rawBody = $("diary-entry-body").value.trim();
      const rawTitle = $("diary-entry-title").value.trim();

      if (!rawBody) {
        showDiaryFeedback("Write a few words before saving your page.");
        $("diary-entry-body").focus();
        return;
      }

      if (state.editingEntryId) {
        const target = state.diaryEntries.find((item) => item.id === state.editingEntryId);
        if (target) {
          target.title = rawTitle || "Untitled Page";
          target.body = rawBody;
          target.mood = state.selectedMood;
          target.updatedAt = Date.now();
        }
        saveEntriesToStorage();
        renderEntries();
        resetDiaryForm();
        SoundFX.playPageTurn();
        showDiaryFeedback("Your page has been updated.");
      } else {
        const newEntry = {
          id: `entry-${Date.now()}`,
          title: rawTitle || "Untitled Page",
          body: rawBody,
          mood: state.selectedMood,
          dateLabel: formatFriendlyDate(),
          createdAt: Date.now(),
        };
        state.diaryEntries.unshift(newEntry);
        saveEntriesToStorage();
        renderEntries();
        resetDiaryForm();
        SoundFX.playChime(523.25);
        showDiaryFeedback("Saved gently into your notebook.");
      }
    });

    $("btn-diary-cancel-edit").addEventListener("click", resetDiaryForm);

    renderMoodChips();
    loadEntriesFromStorage();
    renderEntries();
  }

  /* ==========================================================================
     15. GLOBAL CONTROLS, SETTINGS & KEYBOARD ACCESSIBILITY
     ========================================================================== */
  function syncPreferencesUI() {
    document.body.classList.toggle("reduced-motion", state.reducedMotion);
    document.body.classList.toggle("show-meadow-hints", state.showHints);

    $("setting-sound").checked = state.soundEnabled;
    $("setting-reduced-motion").checked = state.reducedMotion;
    $("setting-hints").checked = state.showHints;

    $("btn-sound-toggle").setAttribute("aria-pressed", String(state.soundEnabled));
    $("icon-sound-on").classList.toggle("hidden", !state.soundEnabled);
    $("icon-sound-off").classList.toggle("hidden", state.soundEnabled);

    if (state.reducedMotion) {
      DustParticles.stop();
      ButterflyEngine.stop();
    } else if (state.phase === "storybook") {
      DustParticles.start();
    } else if (state.phase === "countryside") {
      ButterflyEngine.start();
    }
  }

  function closeSettingsPopover() {
    $("settings-popover").classList.add("hidden");
    $("btn-settings-toggle").setAttribute("aria-expanded", "false");
  }

  function wireGlobalEvents() {
    // Load saved lightweight preferences
    try {
      const savedSound = localStorage.getItem(STORAGE_KEYS.soundEnabled);
      if (savedSound !== null) state.soundEnabled = savedSound === "1";
      const savedMotion = localStorage.getItem(STORAGE_KEYS.reducedMotion);
      if (savedMotion !== null) state.reducedMotion = savedMotion === "1";
    } catch (_err) {
      // Ignore storage access errors
    }

    syncPreferencesUI();

    // Open Book Trigger
    $("btn-open-book").addEventListener("click", () => goToSpread(1));

    // Storybook Prev/Next Controls
    $("btn-prev-page").addEventListener("click", () => goToSpread(state.currentSpread - 1));
    $("btn-next-page").addEventListener("click", () => {
      if (state.currentSpread >= state.totalSpreads) {
        triggerCinematicTransition();
      } else {
        goToSpread(state.currentSpread + 1);
      }
    });

    // Skip Intro
    $("btn-skip-intro").addEventListener("click", () => {
      if (state.isTransitioning) return;
      SoundFX.playChime(493.88);
      enterCountryside({ fromTransition: false });
    });

    // Back to Meadow (top HUD + inside features)
    $("btn-back-meadow").addEventListener("click", returnToMeadow);
    document.querySelectorAll(".js-return-meadow").forEach((btn) => {
      btn.addEventListener("click", returnToMeadow);
    });

    // HUD Music Disc Quick Open
    $("btn-hud-music").addEventListener("click", () => openFeature("playlist"));

    // Sound Toggle
    $("btn-sound-toggle").addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      try {
        localStorage.setItem(STORAGE_KEYS.soundEnabled, state.soundEnabled ? "1" : "0");
      } catch (_err) {}
      syncPreferencesUI();
      if (state.soundEnabled) SoundFX.playChime(523.25);
    });

    // Settings Popover Toggle
    $("btn-settings-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      const pop = $("settings-popover");
      const willOpen = pop.classList.contains("hidden");
      pop.classList.toggle("hidden", !willOpen);
      $("btn-settings-toggle").setAttribute("aria-expanded", String(willOpen));
    });

    $("setting-sound").addEventListener("change", (e) => {
      state.soundEnabled = e.target.checked;
      try {
        localStorage.setItem(STORAGE_KEYS.soundEnabled, state.soundEnabled ? "1" : "0");
      } catch (_err) {}
      syncPreferencesUI();
    });

    $("setting-reduced-motion").addEventListener("change", (e) => {
      state.reducedMotion = e.target.checked;
      try {
        localStorage.setItem(STORAGE_KEYS.reducedMotion, state.reducedMotion ? "1" : "0");
      } catch (_err) {}
      syncPreferencesUI();
    });

    $("setting-hints").addEventListener("change", (e) => {
      state.showHints = e.target.checked;
      syncPreferencesUI();
    });

    $("btn-revisit-book").addEventListener("click", revisitStorybook);

    // Close Settings Popover on Outside Click
    document.addEventListener("click", (e) => {
      const wrap = document.querySelector(".hud-settings-wrap");
      if (wrap && !wrap.contains(e.target)) {
        closeSettingsPopover();
      }
    });

    // Meadow Note Popover Dismiss
    $("btn-close-meadow-note").addEventListener("click", closeMeadowNote);
    $("meadow-note-backdrop").addEventListener("click", (e) => {
      if (e.target === $("meadow-note-backdrop")) {
        closeMeadowNote();
      }
    });

    // Keyboard Accessibility (Arrow keys in storybook, Escape to dismiss popovers/features)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("settings-popover").classList.contains("hidden")) {
          closeSettingsPopover();
          return;
        }
        if (!$("meadow-note-backdrop").classList.contains("hidden")) {
          closeMeadowNote();
          return;
        }
        if (state.phase === "feature") {
          returnToMeadow();
        }
        return;
      }

      if (state.phase === "storybook" && !state.isTransitioning) {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          if (state.currentSpread >= state.totalSpreads) {
            triggerCinematicTransition();
          } else {
            goToSpread(state.currentSpread + 1);
          }
        } else if (e.key === "ArrowLeft" && state.currentSpread > 0) {
          e.preventDefault();
          goToSpread(state.currentSpread - 1);
        }
      }
    });
  }

  /* ==========================================================================
     16. INITIALIZE THE LITTLE WORLD
     ========================================================================== */
  function init() {
    buildStorybookDOM();
    buildCountrysideDetails();
    initApologyLetter();
    initPunchGame();
    initPlaylist();
    initDiary();
    initParallax();
    wireGlobalEvents();
    DustParticles.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
