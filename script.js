/* ==========================================================================
   To My Miss po, Somewhere Under the Same Sky
   Mobile-First Audio-Synchronized Film Engine & Over-Page Flower/Heart Shower
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. DOM References
  // --------------------------------------------------------------------------
  const audio = document.getElementById("filmAudio");
  const scenes = Array.from(document.querySelectorAll(".scene"));
  const sceneBadge = document.getElementById("sceneBadge");
  const topProgressFill = document.getElementById("topProgressFill");
  const audioNotice = document.getElementById("audioNotice");

  const startBtn = document.getElementById("startBtn");
  const replayBtn = document.getElementById("replayBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const playPauseIcon = document.getElementById("playPauseIcon");
  const muteToggle = document.getElementById("muteToggle");
  const muteIcon = document.getElementById("muteIcon");
  const muteLabel = document.getElementById("muteLabel");
  const seekBar = document.getElementById("seekBar");
  const timecode = document.getElementById("timecode");
  const nextSceneBtn = document.getElementById("nextSceneBtn");

  const starfield = document.getElementById("starfield");
  const ambientParticles = document.getElementById("ambientParticles");
  const emojiShower = document.getElementById("emojiShower");

  // --------------------------------------------------------------------------
  // 2. Musical-Phrase Synchronized Film Timeline ("Until I Found You", 2:56)
  //    Aligned carefully with the song's structure:
  //    - 0:00 – 0:11  (11s)  Scene 1: Guitar intro & Opening ("To My Miss po")
  //    - 0:11 – 0:31  (20s)  Scene 2: Verse 1 ("A Thought From Afar")
  //    - 0:31 – 1:18  (47s)  Scene 3: Pre-chorus build + Full 1st Chorus +
  //                          Post-chorus instrumental ("Appreciation Gallery")
  //                          -> Extended to 47 seconds so all 6 staggered
  //                             photos reveal gently & linger with the chorus!
  //    - 1:18 – 1:34  (16s)  Scene 4: Verse 2 ("The Little Things")
  //    - 1:34 – 1:50  (16s)  Scene 5: Verse 2 cont. ("What I Appreciate")
  //    - 1:50 – 2:10  (20s)  Scene 6: 2nd Chorus ("A Sincere Apology")
  //    - 2:10 – 2:28  (18s)  Scene 7: Guitar Solo ("What I Want To Do Better")
  //    - 2:28 – 2:43  (15s)  Scene 8: Final Chorus ("A Grounded Promise")
  //    - 2:43 – 2:56  (13s)  Scene 9: Outro guitar chords ("Thank you for being you")
  // --------------------------------------------------------------------------
  const DEFAULT_DURATION = 175.99;

  const TIMELINE = [
    { id: "scene-1", start: 0,   end: 11 },
    { id: "scene-2", start: 11,  end: 31 },
    { id: "scene-3", start: 31,  end: 78 },
    { id: "scene-4", start: 78,  end: 94 },
    { id: "scene-5", start: 94,  end: 110 },
    { id: "scene-6", start: 110, end: 130 },
    { id: "scene-7", start: 130, end: 148 },
    { id: "scene-8", start: 148, end: 163 },
    { id: "scene-9", start: 163, end: Infinity }
  ];

  let activeSceneId = "scene-1";
  let isSeeking = false;
  let rafId = null;

  // --------------------------------------------------------------------------
  // 3. Helper Utilities
  // --------------------------------------------------------------------------
  function getTotalDuration() {
    return Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : DEFAULT_DURATION;
  }

  function formatTime(seconds) {
    const clean = Math.max(0, Math.floor(seconds || 0));
    const mins = Math.floor(clean / 60);
    const secs = String(clean % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function showNotice(message) {
    if (!audioNotice) return;
    audioNotice.textContent = message;
    audioNotice.hidden = false;
  }

  function hideNotice() {
    if (!audioNotice) return;
    audioNotice.hidden = true;
  }

  function getSceneForTime(currentTime) {
    for (let i = 0; i < TIMELINE.length; i++) {
      const entry = TIMELINE[i];
      if (currentTime >= entry.start && currentTime < entry.end) {
        return entry;
      }
    }
    return TIMELINE[TIMELINE.length - 1];
  }

  // --------------------------------------------------------------------------
  // 4. Scene & UI Synchronization (Driven Strictly by Audio Playback Time)
  // --------------------------------------------------------------------------
  function activateScene(targetId) {
    if (activeSceneId === targetId) return;
    activeSceneId = targetId;

    scenes.forEach((sceneEl) => {
      const isMatch = sceneEl.id === targetId;
      sceneEl.classList.toggle("active", isMatch);
      if (isMatch && sceneBadge) {
        sceneBadge.textContent = sceneEl.dataset.label || "";
      }
    });
  }

  function syncFilmToAudio() {
    const current = audio.currentTime || 0;
    const total = getTotalDuration();

    // Update active scene based on exact playback position
    const targetEntry = getSceneForTime(current);
    activateScene(targetEntry.id);

    // Update progress bar & seek slider
    const pct = Math.min(100, Math.max(0, (current / total) * 100));
    if (topProgressFill) {
      topProgressFill.style.width = `${pct.toFixed(2)}%`;
    }
    if (seekBar && !isSeeking) {
      seekBar.max = total.toFixed(2);
      seekBar.value = Math.min(total, current).toFixed(2);
    }

    // Update timecode display
    if (timecode) {
      timecode.textContent = `${formatTime(current)} / ${formatTime(total)}`;
    }

    // Update play/pause button state
    if (playPauseIcon) {
      playPauseIcon.textContent = audio.paused ? "▶" : "❚❚";
    }
  }

  function animationLoop() {
    syncFilmToAudio();
    if (!audio.paused && !audio.ended) {
      rafId = requestAnimationFrame(animationLoop);
    }
  }

  function startSyncLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(animationLoop);
  }

  // --------------------------------------------------------------------------
  // 5. Playback Controls & Graceful Audio Error Handling
  // --------------------------------------------------------------------------
  async function startPlayback(fromStart = false) {
    hideNotice();
    try {
      if (fromStart || audio.ended || audio.currentTime >= getTotalDuration() - 0.25) {
        audio.currentTime = 0;
      }
      await audio.play();
      syncFilmToAudio();
      startSyncLoop();
    } catch (err) {
      showNotice(
        "Tap Play below to start the music (ensure 'assets/music/until-i-found-you.mp3' is in place)."
      );
      syncFilmToAudio();
    }
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => startPlayback(true));
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => startPlayback(true));
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener("click", async () => {
      if (audio.paused) {
        await startPlayback(false);
      } else {
        audio.pause();
        syncFilmToAudio();
      }
    });
  }

  if (muteToggle) {
    muteToggle.addEventListener("click", () => {
      audio.muted = !audio.muted;
      if (muteIcon) muteIcon.textContent = audio.muted ? "✕" : "♪";
      if (muteLabel) muteLabel.textContent = audio.muted ? "Muted" : "Sound";
    });
  }

  if (seekBar) {
    seekBar.addEventListener("pointerdown", () => {
      isSeeking = true;
    });

    seekBar.addEventListener("input", () => {
      const targetTime = Number(seekBar.value);
      audio.currentTime = targetTime;
      syncFilmToAudio();
    });

    seekBar.addEventListener("change", () => {
      isSeeking = false;
      audio.currentTime = Number(seekBar.value);
      syncFilmToAudio();
    });
  }

  if (nextSceneBtn) {
    nextSceneBtn.addEventListener("click", () => {
      const currentEntry = getSceneForTime(audio.currentTime || 0);
      const currentIndex = TIMELINE.findIndex((item) => item.id === currentEntry.id);
      const nextIndex = Math.min(currentIndex + 1, TIMELINE.length - 1);
      audio.currentTime = TIMELINE[nextIndex].start + 0.05;
      syncFilmToAudio();
    });
  }

  // Audio element event listeners
  audio.addEventListener("loadedmetadata", () => {
    if (seekBar) seekBar.max = getTotalDuration().toFixed(2);
    syncFilmToAudio();
  });

  audio.addEventListener("play", () => {
    hideNotice();
    syncFilmToAudio();
    startSyncLoop();
  });

  audio.addEventListener("pause", () => {
    if (rafId) cancelAnimationFrame(rafId);
    syncFilmToAudio();
  });

  audio.addEventListener("timeupdate", syncFilmToAudio);

  audio.addEventListener("ended", () => {
    if (rafId) cancelAnimationFrame(rafId);
    activateScene("scene-9");
    syncFilmToAudio();
  });

  audio.addEventListener("error", () => {
    showNotice(
      "Audio file could not be loaded. Check that 'assets/music/until-i-found-you.mp3' exists."
    );
  });

  // --------------------------------------------------------------------------
  // 6. Gallery Image Fallback Handling (Graceful Placeholder if Missing)
  // --------------------------------------------------------------------------
  function initGalleryFallbacks() {
    const galleryImages = document.querySelectorAll(".photo-frame img");
    galleryImages.forEach((img) => {
      const placeholder = img.parentElement.querySelector(".photo-placeholder");

      const showPlaceholder = () => {
        img.hidden = true;
        if (placeholder) placeholder.hidden = false;
      };

      img.addEventListener("error", showPlaceholder);

      if (img.complete && img.naturalWidth === 0) {
        showPlaceholder();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. Ambient Twinkling Stars & Soft Bokeh Particles
  // --------------------------------------------------------------------------
  function initSkyDecor() {
    if (starfield) {
      const starCount = 26;
      const glyphs = ["✦", "✧", "·"];
      for (let i = 0; i < starCount; i++) {
        const star = document.createElement("span");
        star.className = "star-dot";
        star.textContent = glyphs[i % glyphs.length];
        star.style.left = `${(Math.random() * 98).toFixed(1)}%`;
        star.style.top = `${(Math.random() * 96).toFixed(1)}%`;
        star.style.fontSize = `${(9 + Math.random() * 8).toFixed(1)}px`;
        star.style.setProperty("--twinkle-dur", `${(3 + Math.random() * 4).toFixed(2)}s`);
        star.style.setProperty("--twinkle-delay", `${(-Math.random() * 5).toFixed(2)}s`);
        starfield.appendChild(star);
      }
    }

    if (ambientParticles) {
      const moteCount = 14;
      for (let i = 0; i < moteCount; i++) {
        const mote = document.createElement("span");
        mote.className = "dust-mote";
        const size = (4 + Math.random() * 7).toFixed(1);
        mote.style.width = `${size}px`;
        mote.style.height = `${size}px`;
        mote.style.left = `${(Math.random() * 96).toFixed(1)}%`;
        mote.style.top = `${(Math.random() * 96).toFixed(1)}%`;
        mote.style.setProperty("--mote-dur", `${(10 + Math.random() * 11).toFixed(1)}s`);
        mote.style.setProperty("--mote-delay", `${(-Math.random() * 10).toFixed(1)}s`);
        mote.style.setProperty("--mote-dx", `${(-18 + Math.random() * 36).toFixed(0)}px`);
        mote.style.setProperty("--mote-dy", `${(-28 + Math.random() * 18).toFixed(0)}px`);
        ambientParticles.appendChild(mote);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. Continuous Falling Flower & Heart Emoji Shower (Over Page, Non-Blocking)
  // --------------------------------------------------------------------------
  function initEmojiShower() {
    if (!emojiShower) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const FLOWERS = ["💐", "🌸", "💮", "🪷", "🌹", "🥀", "🌺", "🌻", "🌼", "🌷"];
    const HEARTS = ["💖", "💗", "💓", "💞", "💕", "💝", "🥰", "💘"];
    const ALL_EMOJIS = [...FLOWERS, ...HEARTS];

    const MAX_ACTIVE_EMOJIS = 22;
    const SPAWN_INTERVAL_MS = 680;

    function spawnEmoji() {
      if (document.hidden) return;
      if (emojiShower.childElementCount >= MAX_ACTIVE_EMOJIS) return;

      const el = document.createElement("span");
      el.className = "falling-emoji";
      el.textContent = ALL_EMOJIS[Math.floor(Math.random() * ALL_EMOJIS.length)];

      const size = 14 + Math.random() * 10;
      const duration = 9.5 + Math.random() * 6.5;
      const startX = 2 + Math.random() * 94;
      const driftMid = -26 + Math.random() * 52;
      const driftEnd = driftMid + (-22 + Math.random() * 44);
      const rotStart = -25 + Math.random() * 50;
      const rotMid = rotStart + (-140 + Math.random() * 280);
      const rotEnd = rotMid + (-140 + Math.random() * 280);
      const opacity = (0.68 + Math.random() * 0.26).toFixed(2);

      el.style.setProperty("--start-x", `${startX.toFixed(2)}vw`);
      el.style.setProperty("--emoji-size", `${size.toFixed(1)}px`);
      el.style.setProperty("--fall-duration", `${duration.toFixed(2)}s`);
      el.style.setProperty("--drift-mid", `${driftMid.toFixed(1)}px`);
      el.style.setProperty("--drift-end", `${driftEnd.toFixed(1)}px`);
      el.style.setProperty("--rot-start", `${rotStart.toFixed(0)}deg`);
      el.style.setProperty("--rot-mid", `${rotMid.toFixed(0)}deg`);
      el.style.setProperty("--rot-end", `${rotEnd.toFixed(0)}deg`);
      el.style.setProperty("--emoji-opacity", opacity);

      el.addEventListener("animationend", () => {
        el.remove();
      }, { once: true });

      emojiShower.appendChild(el);
    }

    // Seed initial petals & hearts right away
    for (let i = 0; i < 8; i++) {
      setTimeout(spawnEmoji, i * 240);
    }

    setInterval(spawnEmoji, SPAWN_INTERVAL_MS);
  }

  // --------------------------------------------------------------------------
  // 9. Initialize Everything
  // --------------------------------------------------------------------------
  initGalleryFallbacks();
  initSkyDecor();
  initEmojiShower();
  syncFilmToAudio();
})();
