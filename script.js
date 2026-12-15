(() => {
  "use strict";

  // ==========================================
  // 1. SOUND EFFECTS (Web Audio API, no files)
  // ==========================================
  let soundEnabled = true;
  let audioCtx = null;

  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.14, type = "sine", volume = 0.12) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playCelebrationChord() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.28, "triangle", 0.12), i * 85);
    });
  }

  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    if (soundEnabled) playTone(660, 0.1);
  });

  // ==========================================
  // 2. CONFETTI ENGINE
  // ==========================================
  const confettiCanvas = document.getElementById("confetti-canvas");
  const confettiCtx = confettiCanvas.getContext("2d");
  const confettiPieces = [];
  const CONFETTI_COLORS = ["#e84a7f", "#ff9a5a", "#f4b942", "#7bdff2", "#b2f7ef", "#9d4edd"];

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener("resize", resizeConfetti);

  function launchConfetti(count = 75, originX = window.innerWidth / 2, originY = window.innerHeight * 0.35) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 5 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        alpha: 1,
      });
    }
  }

  function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const p = confettiPieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.alpha -= 0.008;

      if (p.alpha <= 0 || p.y > confettiCanvas.height + 20) {
        confettiPieces.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = p.alpha;
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rotation * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      confettiCtx.restore();
    }
    requestAnimationFrame(animateConfetti);
  }
  animateConfetti();

  // Gentle welcome burst on load
  setTimeout(() => launchConfetti(45), 400);

  // ==========================================
  // 3. INTERACTIVE 19TH BIRTHDAY CAKE
  // ==========================================
  const cakeEl = document.getElementById("birthday-cake");
  const cakePrompt = document.getElementById("cake-prompt");
  const relightBtn = document.getElementById("relight-btn");
  const flames = document.querySelectorAll("[data-flame]");
  const smokes = document.querySelectorAll("[data-smoke]");
  let candlesLit = true;

  function blowOutCandles() {
    if (!candlesLit) return;
    candlesLit = false;
    flames.forEach((f) => f.classList.add("out"));
    smokes.forEach((s) => {
      s.classList.remove("puff");
      void s.offsetWidth;
      s.classList.add("puff");
    });

    const rect = cakeEl.getBoundingClientRect();
    launchConfetti(90, rect.left + rect.width / 2, rect.top + 30);
    playCelebrationChord();

    cakePrompt.textContent = "Wish made! Happy 19th Birthday, Okmi Muivah! 🎉";
    relightBtn.classList.remove("hidden");
  }

  function relightCandles() {
    candlesLit = true;
    flames.forEach((f) => f.classList.remove("out"));
    smokes.forEach((s) => s.classList.remove("puff"));
    cakePrompt.textContent = "Tap the cake to blow out the candles & make a wish ✨";
    relightBtn.classList.add("hidden");
    playTone(587.33, 0.12);
  }

  cakeEl.addEventListener("click", blowOutCandles);
  cakeEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      blowOutCandles();
    }
  });
  relightBtn.addEventListener("click", relightCandles);

  // ==========================================
  // 4. ONE-BY-ONE MEMORY SPOTLIGHT
  // ==========================================
  const MEMORIES = [
    {
      src: "FB_IMG_1659276122371.jpg",
      tag: "Memory 01 • 2022",
      caption: "A timeless smile worth celebrating every single year.",
    },
    {
      src: "IMG-20220313-WA0007.jpg",
      tag: "Memory 02 • March 2022",
      caption: "Golden moments that still bring instant warmth.",
    },
    {
      src: "IMG-20220313-WA0008.jpg",
      tag: "Memory 03 • March 2022",
      caption: "Pure joy, caught right in the middle of the day.",
    },
    {
      src: "WhatsApp Image 2024-01-02 at 15.14.24_69ab4351.jpg",
      tag: "Memory 04 • Jan 2024",
      caption: "Stepping into new adventures with grace.",
    },
    {
      src: "IMG_20240724_164630.jpg",
      tag: "Memory 05 • July 2024",
      caption: "Unforgettable vibes and favorite memories.",
    },
    {
      src: "IMG_20240724_164633.jpg",
      tag: "Memory 06 • July 2024",
      caption: "The kind of energy that lights up any room.",
    },
    {
      src: "last.jpeg",
      tag: "Memory 07 • Finale",
      caption: "And now—welcome to 19, Okmi Muivah! ✨",
    },
  ];

  let currentIndex = 0;
  let autoplayTimer = null;

  const carCabin = document.getElementById("car-cabin");
  const speedNum = document.getElementById("speed-num");
  const polaroidFrame = document.getElementById("polaroid-frame");
  const spotlightImg = document.getElementById("spotlight-img");
  const photoTag = document.getElementById("photo-tag");
  const photoCaption = document.getElementById("photo-caption");
  const photoCounter = document.getElementById("photo-counter");
  const dotsContainer = document.getElementById("progress-dots");
  const prevBtn = document.getElementById("prev-photo");
  const nextBtn = document.getElementById("next-photo");
  const autoplayBtn = document.getElementById("autoplay-btn");
  let cruiseTimeout = null;

  // Build progress dots
  MEMORIES.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot-btn";
    dot.setAttribute("aria-label", `Show memory ${idx + 1}`);
    dot.addEventListener("click", () => {
      stopAutoplay();
      showMemory(idx);
    });
    dotsContainer.appendChild(dot);
  });

  function showMemory(index) {
    currentIndex = (index + MEMORIES.length) % MEMORIES.length;
    const item = MEMORIES[currentIndex];

    carCabin.classList.add("cruising-fast");
    if (speedNum) speedNum.textContent = "42";
    clearTimeout(cruiseTimeout);
    cruiseTimeout = setTimeout(() => {
      carCabin.classList.remove("cruising-fast");
      if (speedNum) speedNum.textContent = "19";
    }, 520);

    polaroidFrame.classList.add("switching");
    setTimeout(() => {
      spotlightImg.src = item.src;
      spotlightImg.alt = `${item.tag} — ${item.caption}`;
      photoTag.textContent = item.tag;
      photoCaption.textContent = item.caption;
      photoCounter.textContent = `${currentIndex + 1} / ${MEMORIES.length}`;

      document.querySelectorAll(".dot-btn").forEach((d, i) => {
        d.classList.toggle("active", i === currentIndex);
      });

      polaroidFrame.classList.remove("switching");
    }, 200);
  }

  function startAutoplay() {
    if (autoplayTimer) return;
    autoplayBtn.textContent = "⏸ Park Car";
    autoplayTimer = setInterval(() => {
      showMemory(currentIndex + 1);
    }, 3600);
  }

  function stopAutoplay() {
    if (!autoplayTimer) return;
    clearInterval(autoplayTimer);
    autoplayTimer = null;
    autoplayBtn.textContent = "🚗 Auto-Drive";
  }

  prevBtn.addEventListener("click", () => {
    stopAutoplay();
    playTone(440, 0.08);
    showMemory(currentIndex - 1);
  });

  nextBtn.addEventListener("click", () => {
    stopAutoplay();
    playTone(523.25, 0.08);
    showMemory(currentIndex + 1);
  });

  autoplayBtn.addEventListener("click", () => {
    if (autoplayTimer) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  // Touch swipe support on polaroid
  let touchStartX = 0;
  polaroidFrame.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  polaroidFrame.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      stopAutoplay();
      showMemory(diff < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  }, { passive: true });

  // Keyboard navigation when focused near memories
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (catcherRunning) return;
    if (e.key === "ArrowLeft") {
      stopAutoplay();
      showMemory(currentIndex - 1);
    } else if (e.key === "ArrowRight") {
      stopAutoplay();
      showMemory(currentIndex + 1);
    }
  });

  // Initialize first photo
  showMemory(0);

  // Video Modal
  const videoBtn = document.getElementById("video-memory-btn");
  const videoModal = document.getElementById("video-modal");
  const closeVideoBtn = document.getElementById("close-video-modal");
  const memoryVideo = document.getElementById("memory-video");

  videoBtn.addEventListener("click", () => {
    stopAutoplay();
    videoModal.classList.remove("hidden");
  });

  function closeVideo() {
    memoryVideo.pause();
    videoModal.classList.add("hidden");
  }

  closeVideoBtn.addEventListener("click", closeVideo);
  videoModal.addEventListener("click", (e) => {
    if (e.target === videoModal) closeVideo();
  });

  // ==========================================
  // 5. GAME TABS
  // ==========================================
  const tabButtons = document.querySelectorAll(".tab-btn");
  const gamePanels = {
    balloons: document.getElementById("panel-balloons"),
    catcher: document.getElementById("panel-catcher"),
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.game;
      tabButtons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      Object.entries(gamePanels).forEach(([key, panel]) => {
        panel.classList.toggle("active", key === target);
      });
    });
  });

  // ==========================================
  // 6. GAME 1: POP 19 BALLOONS
  // ==========================================
  const balloonStage = document.getElementById("balloon-stage");
  const balloonOverlay = document.getElementById("balloon-overlay");
  const balloonStartBtn = document.getElementById("balloon-start");
  const balloonOverlayBtn = document.getElementById("balloon-overlay-btn");
  const balloonScoreEl = document.getElementById("balloon-score");
  const balloonTimeEl = document.getElementById("balloon-time");

  let balloonScore = 0;
  let balloonTime = 30;
  let balloonActive = false;
  let balloonSpawnId = null;
  let balloonTimerId = null;
  let balloonAnimId = null;
  const activeBalloons = [];

  const BALLOON_PALETTE = ["#e84a7f", "#ff9a5a", "#7209b7", "#4cc9f0", "#f72585", "#06d6a0"];

  function clearBalloons() {
    activeBalloons.forEach((b) => b.el.remove());
    activeBalloons.length = 0;
  }

  function showPopText(x, y, text) {
    const label = document.createElement("span");
    label.className = "pop-burst";
    label.textContent = text;
    label.style.left = `${x}px`;
    label.style.top = `${y}px`;
    balloonStage.appendChild(label);
    setTimeout(() => label.remove(), 650);
  }

  function spawnBalloon() {
    if (!balloonActive) return;
    const el = document.createElement("div");
    el.className = "balloon";

    const roll = Math.random();
    let kind = "normal";
    let points = 1;
    if (roll > 0.84) {
      kind = "gold";
      points = 3;
      el.style.background = "linear-gradient(135deg, #ffd166, #f4a261)";
      el.textContent = "★3";
    } else if (roll < 0.14) {
      kind = "spiky";
      points = -2;
      el.style.background = "linear-gradient(135deg, #3a2d36, #1b1419)";
      el.textContent = "💣";
    } else {
      const color = BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];
      el.style.background = color;
    }

    const stageWidth = balloonStage.clientWidth || 600;
    const x = 16 + Math.random() * Math.max(40, stageWidth - 92);
    const speed = 0.75 + Math.random() * 0.85;
    const swayOffset = Math.random() * Math.PI * 2;

    el.style.left = `${x}px`;
    el.style.bottom = "-85px";

    const item = { el, x, y: -85, speed, swayOffset, points, kind };

    el.addEventListener("pointerdown", () => {
      if (!balloonActive) return;
      balloonScore = Math.max(0, balloonScore + points);
      balloonScoreEl.textContent = String(balloonScore);

      if (kind === "spiky") {
        playTone(180, 0.18, "sawtooth", 0.1);
        showPopText(item.x, balloonStage.clientHeight - item.y - 60, "-2 💥");
      } else {
        playTone(kind === "gold" ? 880 : 620, 0.1, "triangle", 0.12);
        showPopText(item.x, balloonStage.clientHeight - item.y - 60, `+${points} 🎈`);
      }

      el.remove();
      const idx = activeBalloons.indexOf(item);
      if (idx > -1) activeBalloons.splice(idx, 1);

      if (balloonScore >= 19) {
        endBalloonGame(true);
      }
    });

    balloonStage.appendChild(el);
    activeBalloons.push(item);
  }

  function updateBalloons(ts) {
    if (!balloonActive) return;
    const maxH = balloonStage.clientHeight + 90;
    for (let i = activeBalloons.length - 1; i >= 0; i--) {
      const b = activeBalloons[i];
      b.y += b.speed;
      const sway = Math.sin(ts * 0.003 + b.swayOffset) * 14;
      b.el.style.bottom = `${b.y}px`;
      b.el.style.transform = `translateX(${sway}px)`;

      if (b.y > maxH) {
        b.el.remove();
        activeBalloons.splice(i, 1);
      }
    }
    balloonAnimId = requestAnimationFrame(updateBalloons);
  }

  function startBalloonGame() {
    clearBalloons();
    clearInterval(balloonSpawnId);
    clearInterval(balloonTimerId);
    cancelAnimationFrame(balloonAnimId);

    balloonScore = 0;
    balloonTime = 30;
    balloonActive = true;
    balloonScoreEl.textContent = "0";
    balloonTimeEl.textContent = "30";
    balloonOverlay.classList.add("hidden");

    spawnBalloon();
    balloonSpawnId = setInterval(spawnBalloon, 620);
    balloonTimerId = setInterval(() => {
      balloonTime -= 1;
      balloonTimeEl.textContent = String(balloonTime);
      if (balloonTime <= 0) {
        endBalloonGame(balloonScore >= 19);
      }
    }, 1000);
    balloonAnimId = requestAnimationFrame(updateBalloons);
  }

  function endBalloonGame(won) {
    balloonActive = false;
    clearInterval(balloonSpawnId);
    clearInterval(balloonTimerId);
    cancelAnimationFrame(balloonAnimId);
    clearBalloons();

    balloonOverlay.classList.remove("hidden");
    const title = balloonOverlay.querySelector("h3");
    const desc = balloonOverlay.querySelector("p");
    if (won) {
      title.textContent = "19 Balloons Popped! 🎉";
      desc.textContent = "You crushed the 19th birthday challenge, Okmi Muivah!";
      launchConfetti(90);
      playCelebrationChord();
      setTimeout(() => openWinSurprise("19 Balloons Popped! 🎈"), 550);
    } else {
      title.textContent = `Time's Up! Score: ${balloonScore} / 19`;
      desc.textContent = "So close! Tap below to try again for all 19 balloons.";
    }
    balloonOverlayBtn.textContent = "Play Again 🎈";
  }

  balloonStartBtn.addEventListener("click", startBalloonGame);
  balloonOverlayBtn.addEventListener("click", startBalloonGame);

  // ==========================================
  // 7. GAME 2: CUPCAKE & GIFT CATCHER
  // ==========================================
  const catcherCanvas = document.getElementById("catcher-canvas");
  const cCtx = catcherCanvas.getContext("2d");
  const catcherOverlay = document.getElementById("catcher-overlay");
  const catcherStartBtn = document.getElementById("catcher-start");
  const catcherOverlayBtn = document.getElementById("catcher-overlay-btn");
  const catcherScoreEl = document.getElementById("catcher-score");
  const catcherLivesEl = document.getElementById("catcher-lives");

  let catcherRunning = false;
  let catcherScore = 0;
  let catcherLives = 3;
  let catcherAnimId = null;
  let lastSpawn = 0;
  let catcherSurpriseShown = false;

  const basket = { x: 300, y: 332, width: 88, height: 26, vx: 0 };
  const fallingItems = [];
  const keysPressed = { left: false, right: false };

  const ITEM_TYPES = [
    { emoji: "🧁", points: 1, bad: false, speed: 2.5 },
    { emoji: "🎁", points: 2, bad: false, speed: 2.9 },
    { emoji: "⭐", points: 3, bad: false, speed: 3.4 },
    { emoji: "🪨", points: 0, bad: true, speed: 3.1 },
  ];

  function updateLivesDisplay() {
    catcherLivesEl.textContent = catcherLives > 0 ? "❤️".repeat(catcherLives) : "💔";
  }

  function startCatcherGame() {
    catcherRunning = true;
    catcherScore = 0;
    catcherLives = 3;
    catcherSurpriseShown = false;
    fallingItems.length = 0;
    lastSpawn = 0;
    basket.x = catcherCanvas.width / 2 - basket.width / 2;
    catcherScoreEl.textContent = "0";
    updateLivesDisplay();
    catcherOverlay.classList.add("hidden");
    cancelAnimationFrame(catcherAnimId);
    catcherAnimId = requestAnimationFrame(loopCatcher);
  }

  function endCatcherGame() {
    catcherRunning = false;
    cancelAnimationFrame(catcherAnimId);
    catcherOverlay.classList.remove("hidden");
    catcherOverlay.querySelector("h3").textContent = `Sweet Catch! Score: ${catcherScore}`;
    catcherOverlay.querySelector("p").textContent =
      catcherScore >= 19
        ? "19+ points! Birthday reflexes unlocked! 🎉"
        : "Try to reach 19+ points while dodging the coals!";
    catcherOverlayBtn.textContent = "Play Again 🧁";
    if (catcherScore >= 19) {
      launchConfetti(80);
      playCelebrationChord();
    }
  }

  function loopCatcher(timestamp) {
    if (!catcherRunning) return;

    if (keysPressed.left) basket.x -= 6.5;
    if (keysPressed.right) basket.x += 6.5;
    basket.x = Math.max(8, Math.min(catcherCanvas.width - basket.width - 8, basket.x));

    if (timestamp - lastSpawn > 720) {
      lastSpawn = timestamp;
      const spec = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
      fallingItems.push({
        x: 24 + Math.random() * (catcherCanvas.width - 48),
        y: -24,
        emoji: spec.emoji,
        points: spec.points,
        bad: spec.bad,
        speed: spec.speed + Math.min(1.8, catcherScore * 0.04),
      });
    }

    cCtx.clearRect(0, 0, catcherCanvas.width, catcherCanvas.height);

    // Draw basket
    cCtx.fillStyle = "#4d2240";
    cCtx.beginPath();
    cCtx.roundRect(basket.x, basket.y, basket.width, basket.height, 12);
    cCtx.fill();

    cCtx.fillStyle = "#fff";
    cCtx.font = "bold 12px Plus Jakarta Sans, sans-serif";
    cCtx.textAlign = "center";
    cCtx.fillText("MUIVAH 19", basket.x + basket.width / 2, basket.y + 17);

    // Draw & update falling items
    cCtx.font = "28px serif";
    for (let i = fallingItems.length - 1; i >= 0; i--) {
      const it = fallingItems[i];
      it.y += it.speed;
      cCtx.fillText(it.emoji, it.x, it.y);

      const caught =
        it.y >= basket.y - 4 &&
        it.y <= basket.y + basket.height + 10 &&
        it.x >= basket.x - 10 &&
        it.x <= basket.x + basket.width + 10;

      if (caught) {
        fallingItems.splice(i, 1);
        if (it.bad) {
          catcherLives -= 1;
          updateLivesDisplay();
          playTone(170, 0.2, "sawtooth", 0.1);
          if (catcherLives <= 0) {
            endCatcherGame();
            return;
          }
        } else {
          catcherScore += it.points;
          catcherScoreEl.textContent = String(catcherScore);
          playTone(540 + it.points * 90, 0.1, "triangle", 0.11);
          if (catcherScore >= 19 && !catcherSurpriseShown) {
            catcherSurpriseShown = true;
            endCatcherGame();
            setTimeout(() => openWinSurprise("Cupcake Champion! 🧁"), 450);
            return;
          }
        }
        continue;
      }

      if (it.y > catcherCanvas.height + 24) {
        fallingItems.splice(i, 1);
      }
    }

    catcherAnimId = requestAnimationFrame(loopCatcher);
  }

  function moveBasketToPointer(e) {
    if (!catcherRunning) return;
    const rect = catcherCanvas.getBoundingClientRect();
    const scaleX = catcherCanvas.width / rect.width;
    const pointerX = (e.clientX - rect.left) * scaleX;
    basket.x = Math.max(8, Math.min(catcherCanvas.width - basket.width - 8, pointerX - basket.width / 2));
  }

  catcherCanvas.addEventListener("pointerdown", moveBasketToPointer);
  catcherCanvas.addEventListener("pointermove", moveBasketToPointer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") keysPressed.left = true;
    if (e.key === "ArrowRight") keysPressed.right = true;
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") keysPressed.left = false;
    if (e.key === "ArrowRight") keysPressed.right = false;
  });

  catcherStartBtn.addEventListener("click", startCatcherGame);
  catcherOverlayBtn.addEventListener("click", startCatcherGame);

  // ==========================================
  // 8. WIN SURPRISE MODAL
  // ==========================================
  const surpriseModal = document.getElementById("surprise-modal");
  const surpriseTitle = document.getElementById("surprise-title");
  const closeSurpriseBtn = document.getElementById("close-surprise-modal");
  const surpriseWrapped = document.getElementById("surprise-wrapped");
  const surpriseRevealed = document.getElementById("surprise-revealed");
  const unwrapGiftBtn = document.getElementById("unwrap-gift-btn");
  const surpriseVideoBtn = document.getElementById("surprise-video-btn");
  const surpriseConfettiBtn = document.getElementById("surprise-confetti-btn");

  function openWinSurprise(reasonText) {
    surpriseTitle.textContent = reasonText || "You Won! 🎁";
    surpriseWrapped.classList.remove("hidden");
    surpriseRevealed.classList.add("hidden");
    surpriseModal.classList.remove("hidden");
  }

  function closeWinSurprise() {
    surpriseModal.classList.add("hidden");
  }

  unwrapGiftBtn.addEventListener("click", () => {
    surpriseWrapped.classList.add("hidden");
    surpriseRevealed.classList.remove("hidden");
    launchConfetti(110);
    playCelebrationChord();
  });

  surpriseVideoBtn.addEventListener("click", () => {
    closeWinSurprise();
    videoModal.classList.remove("hidden");
  });

  surpriseConfettiBtn.addEventListener("click", () => {
    launchConfetti(90);
    playTone(783.99, 0.15, "triangle", 0.12);
  });

  closeSurpriseBtn.addEventListener("click", closeWinSurprise);
  surpriseModal.addEventListener("click", (e) => {
    if (e.target === surpriseModal) closeWinSurprise();
  });

  // ==========================================
  // 9. 19TH-YEAR FORTUNE JAR
  // ==========================================
  const FORTUNES = [
    "Year 19 brings a bold new adventure you didn't even know you were ready for.",
    "Someone close to you is about to make you laugh until your cheeks hurt.",
    "Your kindness this year will come back to you multiplied by ten.",
    "Mini-dare: Treat yourself to your favorite dessert today—zero guilt!",
    "A dream you've been quietly holding onto is about to take its first real step.",
    "19 looks radiant on you—expect unexpected compliments all week.",
    "You will discover a new favorite song that becomes the soundtrack of your year.",
    "Good news is already on its way to your inbox.",
    "Your confidence is leveling up—trust your instincts in Year 19.",
    "A spontaneous plan this month will turn into a core memory.",
    "May your coffee be strong, your playlists timeless, and your heart light.",
    "You are entering your most creative, fearless era yet.",
    "Mini-dare: Take a goofy selfie today and save it for your 20th birthday!",
    "New friendships and deeper connections are blooming around you.",
    "Everything you've been working quietly toward is starting to shine.",
    "You deserve a year full of soft mornings and exciting nights.",
    "Plot twist: Year 19 turns out to be your favorite chapter so far.",
    "Luck is on your side—take that chance you've been overthinking.",
    "Happy 19th Birthday, Okmi Muivah! Never stop being wonderfully you. 💖",
  ];

  const jarBtn = document.getElementById("jar-btn");
  const fortuneSlip = document.getElementById("fortune-slip");
  const fortuneBadge = document.getElementById("fortune-badge");
  const fortuneText = document.getElementById("fortune-text");
  let fortuneIdx = 0;

  jarBtn.addEventListener("click", () => {
    const note = FORTUNES[fortuneIdx];
    fortuneBadge.textContent = `Note ${fortuneIdx + 1} of ${FORTUNES.length}`;
    fortuneText.textContent = note;
    fortuneIdx = (fortuneIdx + 1) % FORTUNES.length;

    fortuneSlip.classList.remove("pop");
    void fortuneSlip.offsetWidth;
    fortuneSlip.classList.add("pop");

    playTone(740, 0.12, "sine", 0.11);
    if (fortuneIdx === 0) launchConfetti(45);
  });
})();
