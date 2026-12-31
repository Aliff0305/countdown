(() => {
  const TARGET_YEAR = 2027;

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const countdownGrid = document.getElementById("countdown-grid");
  const celebrationStrip = document.getElementById("celebration-strip");
  const mainHeading = document.getElementById("main-heading");
  const mainSub = document.getElementById("main-sub");

  const timezoneDisplay = document.getElementById("timezone-display");
  const localClock = document.getElementById("local-clock");

  const views = {
    closed: document.getElementById("view-closed"),
    open: document.getElementById("view-open"),
    flowers: document.getElementById("view-flowers"),
    letter: document.getElementById("view-letter"),
  };

  const openEnvelopeBtn = document.getElementById("open-envelope-btn");
  const envelopeLockBadge = document.getElementById("envelope-lock-badge");
  const tapPrompt = document.getElementById("tap-prompt");
  const lockFeedback = document.getElementById("lock-feedback");
  const closeEnvelopeBtn = document.getElementById("close-envelope-btn");
  const pickFlowersBtn = document.getElementById("pick-flowers-btn");
  const pickLetterBtn = document.getElementById("pick-letter-btn");
  const backButtons = document.querySelectorAll("[data-back-to]");

  const fireworksBtn = document.getElementById("fireworks-btn");
  const previewBtn = document.getElementById("preview-btn");

  let isPreviewCelebration = false;
  let isEnvelopeUnlocked = false;
  let currentView = "closed";
  let lockFeedbackTimer = null;
  let hasCelebrated = false;
  let lastSecondValue = null;

  /**
   * Mengganti tampilan aktif (amplop tertutup, amplop terbuka, bunga, atau surat).
   */
  function showView(viewKey) {
    currentView = viewKey;
    Object.entries(views).forEach(([key, section]) => {
      section.classList.toggle("hidden", key !== viewKey);
      section.classList.toggle("active", key === viewKey);
    });
  }

  /**
   * Format angka menjadi minimal 2 digit (mis. 05).
   */
  function padTwo(value) {
    return String(value).padStart(2, "0");
  }

  /**
   * Menghasilkan label offset UTC perangkat saat ini (mis. UTC+08:00).
   */
  function formatUtcOffset(date) {
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const absMinutes = Math.abs(offsetMinutes);
    const hours = padTwo(Math.floor(absMinutes / 60));
    const minutes = padTwo(absMinutes % 60);
    return `UTC${sign}${hours}:${minutes}`;
  }

  /**
   * Mendeteksi zona waktu IANA & singkatan lokal perangkat secara otomatis.
   */
  function getDeviceTimezoneInfo(now) {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone || "Zona Waktu Lokal";
    const utcOffset = formatUtcOffset(now);

    let shortZone = "";
    try {
      const parts = new Intl.DateTimeFormat("id-ID", {
        timeZoneName: "short",
      }).formatToParts(now);
      const tzPart = parts.find((part) => part.type === "timeZoneName");
      shortZone = tzPart ? tzPart.value : "";
    } catch {
      shortZone = "";
    }

    const friendlyRegion = resolved.replace(/_/g, " ");
    if (shortZone && !shortZone.includes("GMT")) {
      return `📍 ${friendlyRegion} (${shortZone} • ${utcOffset})`;
    }
    return `📍 ${friendlyRegion} (${utcOffset})`;
  }

  /**
   * Memperbarui countdown menuju 1 Jan 2027 00:00:00 waktu lokal perangkat.
   */
  function updateCountdown() {
    const now = new Date();
    const target2027 = new Date(TARGET_YEAR, 0, 1, 0, 0, 0, 0);

    timezoneDisplay.textContent = getDeviceTimezoneInfo(now);

    localClock.textContent = new Intl.DateTimeFormat("id-ID", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(now);

    const diffMs = target2027.getTime() - now.getTime();
    const isNewYearReached = diffMs <= 0 || isPreviewCelebration;
    isEnvelopeUnlocked = isNewYearReached;

    openEnvelopeBtn.classList.toggle("is-locked", !isEnvelopeUnlocked);
    openEnvelopeBtn.setAttribute("aria-disabled", String(!isEnvelopeUnlocked));
    openEnvelopeBtn.setAttribute(
      "aria-label",
      isEnvelopeUnlocked
        ? "Ketuk untuk membuka amplop hadiah 2027"
        : "Amplop terkunci hingga Tahun Baru 2027"
    );
    envelopeLockBadge.classList.toggle("hidden", isEnvelopeUnlocked);

    if (isNewYearReached) {
      document.body.classList.add("celebrating");
      countdownGrid.classList.add("hidden");
      celebrationStrip.classList.remove("hidden");
      lockFeedback.classList.add("hidden");
      tapPrompt.textContent = "Tap to open! ✨";
      mainHeading.textContent = "happy new year 2027, Nawa!";
      mainSub.textContent = isPreviewCelebration
        ? "Pratinjau perayaan 2027 aktif — ketuk amplop untuk membuka bunga & suratmu!"
        : "Tahun 2027 telah tiba! Ketuk amplop untuk membuka bunga & suratmu.";

      if (!hasCelebrated) {
        hasCelebrated = true;
        triggerGrandCelebration();
      }
      return;
    }

    if (currentView !== "closed") {
      showView("closed");
    }

    hasCelebrated = false;
    document.body.classList.remove("celebrating");
    confettiPieces.length = 0;
    countdownGrid.classList.remove("hidden");
    celebrationStrip.classList.add("hidden");
    tapPrompt.textContent = "🔒 Terkunci hingga 1 Jan 2027, 00:00 waktu lokal";
    mainHeading.textContent = "happy new year, Nawa!";
    mainSub.textContent =
      "Amplop hadiah spesial ini baru bisa dibuka saat sudah memasuki Tahun Baru 2027.";

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = padTwo(days);
    hoursEl.textContent = padTwo(hours);
    minutesEl.textContent = padTwo(minutes);
    secondsEl.textContent = padTwo(seconds);

    if (lastSecondValue !== seconds) {
      lastSecondValue = seconds;
      secondsEl.classList.remove("tick");
      void secondsEl.offsetWidth;
      secondsEl.classList.add("tick");
    }
  }

  /**
   * Membuat deretan lampu hias kecil mengikuti lengkungan kabel di bagian atas layar.
   */
  function initStringLights() {
    const bulbRow = document.getElementById("bulb-row");
    const count = 24;
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = "bulb";
      const pct = ((i + 0.5) / count) * 100;
      const curveOffset = Math.abs(Math.sin((i / count) * Math.PI * 3)) * 22;
      bulb.style.left = `${pct}%`;
      bulb.style.top = `${14 + curveOffset}px`;
      bulb.style.animationDelay = `${(i * 0.18).toFixed(2)}s`;
      bulbRow.appendChild(bulb);
    }
  }

  // Navigasi Amplop & Hadiah
  openEnvelopeBtn.addEventListener("click", () => {
    if (!isEnvelopeUnlocked) {
      openEnvelopeBtn.classList.remove("shake");
      void openEnvelopeBtn.offsetWidth;
      openEnvelopeBtn.classList.add("shake");

      lockFeedback.textContent = "⏳ Sabar ya! Amplop baru bisa dibuka saat masuk 2027 ✨";
      lockFeedback.classList.remove("hidden");
      clearTimeout(lockFeedbackTimer);
      lockFeedbackTimer = setTimeout(() => {
        lockFeedback.classList.add("hidden");
      }, 2800);
      return;
    }

    showView("open");
    launchBurstCluster(2, false, false);
  });

  closeEnvelopeBtn.addEventListener("click", () => {
    showView("closed");
  });

  pickFlowersBtn.addEventListener("click", () => {
    showView("flowers");
    launchBurstCluster(2, false, false);
  });

  pickLetterBtn.addEventListener("click", () => {
    showView("letter");
    launchBurstCluster(2, false, false);
  });

  backButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-back-to") || "open";
      showView(target);
    });
  });

  // --- Kanvas Bintang, Kembang Api & Konfeti ---
  const canvas = document.getElementById("sky-canvas");
  const ctx = canvas.getContext("2d");
  const stars = [];
  const rockets = [];
  const particles = [];
  const confettiPieces = [];
  const palettes = [
    ["#fde68a", "#fbbf24", "#f59e0b"],
    ["#fda4af", "#fb7185", "#f43f5e"],
    ["#93c5fd", "#60a5fa", "#a5b4fc"],
    ["#6ee7b7", "#34d399", "#fde047"],
    ["#f0abfc", "#c084fc", "#f9a8d4"],
  ];
  const confettiColors = ["#fbbf24", "#fb7185", "#60a5fa", "#34d399", "#c084fc", "#fef08a"];

  let width = 0;
  let height = 0;
  let celebrationFrame = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    const starCount = Math.min(170, Math.floor((width * height) / 8500));
    for (let i = 0; i < starCount; i++) {
      // Konsentrasi kilau emas ekstra di sudut kiri & kanan bawah seperti pada referensi
      const isCornerSparkle = i < 40;
      const onLeft = i % 2 === 0;
      const x = isCornerSparkle
        ? onLeft
          ? Math.random() * width * 0.28
          : width - Math.random() * width * 0.28
        : Math.random() * width;
      const y = isCornerSparkle
        ? height - Math.random() * height * 0.34
        : Math.random() * height;

      stars.push({
        x,
        y,
        radius: isCornerSparkle ? Math.random() * 2.2 + 0.8 : Math.random() * 1.5 + 0.4,
        alpha: isCornerSparkle ? Math.random() * 0.7 + 0.3 : Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.01,
        gold: isCornerSparkle || Math.random() < 0.35,
      });
    }
  }

  function createFirework(x, y, grand = false) {
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const secondaryPalette = palettes[Math.floor(Math.random() * palettes.length)];
    const count = grand ? 72 : 44;
    const isRing = Math.random() < 0.35;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      const baseSpeed = isRing ? 4.4 : Math.random() * 4.8 + 1.7;
      const color =
        i % 3 === 0
          ? secondaryPalette[Math.floor(Math.random() * secondaryPalette.length)]
          : palette[Math.floor(Math.random() * palette.length)];

      particles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed,
        alpha: 1,
        decay: Math.random() * 0.013 + 0.01,
        color,
        size: Math.random() * 2.2 + 1.4,
        twinkle: Math.random() < 0.45,
      });
    }
  }

  function launchRocket(targetX, targetY, grand = false) {
    const startX = targetX + (Math.random() - 0.5) * 80;
    const startY = height + 10;
    const dx = targetX - startX;
    const dy = targetY - startY;
    const frames = Math.floor(Math.random() * 14 + 24);

    rockets.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      vx: dx / frames,
      vy: dy / frames,
      framesLeft: frames,
      grand,
      color: "#fde68a",
    });
  }

  function launchBurstCluster(count = 3, withRockets = false, grand = false) {
    for (let i = 0; i < count; i++) {
      const x = width * (0.12 + Math.random() * 0.76);
      const y = height * (0.12 + Math.random() * 0.44);
      if (withRockets) {
        launchRocket(x, y, grand);
      } else {
        createFirework(x, y, grand);
      }
    }
  }

  function spawnConfetti(count = 110) {
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * width,
        y: Math.random() * -height * 0.6,
        w: Math.random() * 7 + 5,
        h: Math.random() * 4 + 3,
        vx: (Math.random() - 0.5) * 1.8,
        vy: Math.random() * 2.2 + 1.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.16,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        alpha: Math.random() * 0.4 + 0.6,
      });
    }
  }

  function triggerGrandCelebration() {
    launchBurstCluster(5, false, true);
    launchBurstCluster(4, true, true);
    spawnConfetti(120);
  }

  function renderFrame() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.phase += star.speed;
        const twinkle = star.alpha + Math.sin(star.phase) * 0.25;
        const alpha = Math.max(0.08, Math.min(1, twinkle));
        ctx.fillStyle = star.gold
          ? `rgba(253, 230, 138, ${alpha})`
          : `rgba(248, 250, 252, ${alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (hasCelebrated) {
        celebrationFrame += 1;
        if (celebrationFrame % 24 === 0) {
          launchBurstCluster(2, true, true);
        }
        if (confettiPieces.length < 95 && celebrationFrame % 12 === 0) {
          spawnConfetti(14);
        }
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        if (r.framesLeft <= 0) {
          createFirework(r.x, r.y, r.grand);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055;
        p.vx *= 0.984;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.55 + Math.random() * 0.45 : 1;
        ctx.globalAlpha = p.alpha * flicker;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      for (let i = confettiPieces.length - 1; i >= 0; i--) {
        const c = confettiPieces[i];
        c.x += c.vx + Math.sin(c.y * 0.025) * 0.6;
        c.y += c.vy;
        c.rotation += c.rotSpeed;

        if (c.y > height + 20) {
          if (hasCelebrated) {
            c.y = -15;
            c.x = Math.random() * width;
          } else {
            confettiPieces.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(renderFrame);
  }

  fireworksBtn.addEventListener("click", () => {
    launchBurstCluster(4, true, true);
  });

  previewBtn.addEventListener("click", () => {
    isPreviewCelebration = !isPreviewCelebration;
    previewBtn.textContent = isPreviewCelebration ? "⏳ Kembali ke Countdown" : "🎆 Pratinjau 2027";
    updateCountdown();
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    createFirework(event.clientX, event.clientY, hasCelebrated);
  });

  window.addEventListener("resize", resizeCanvas);

  initStringLights();
  resizeCanvas();
  updateCountdown();
  setInterval(updateCountdown, 250);
  requestAnimationFrame(renderFrame);
})();
