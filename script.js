(() => {
  const TARGET_YEAR = 2027;

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const countdownSection = document.getElementById("countdown-section");
  const celebrationBanner = document.getElementById("celebration-banner");
  const mainTitle = document.getElementById("main-title");
  const mainSubtitle = document.getElementById("main-subtitle");

  const timezoneDisplay = document.getElementById("timezone-display");
  const localClock = document.getElementById("local-clock");

  const fireworksBtn = document.getElementById("fireworks-btn");
  const previewBtn = document.getElementById("preview-btn");

  let isPreviewCelebration = false;
  let hasCelebrated = false;
  let lastSecondValue = null;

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
      return `${friendlyRegion} (${shortZone} • ${utcOffset})`;
    }
    return `${friendlyRegion} (${utcOffset})`;
  }

  /**
   * Memperbarui tampilan waktu lokal perangkat dan countdown menuju 1 Jan 2027 00:00:00 waktu lokal.
   */
  function updateCountdown() {
    const now = new Date();

    // Target dihitung menggunakan waktu lokal perangkat,
    // sehingga otomatis mengikuti lokasi/zona waktu perangkat saat ini.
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

    if (isNewYearReached) {
      document.body.classList.add("celebrating");
      countdownSection.classList.add("hidden");
      celebrationBanner.classList.remove("hidden");
      mainTitle.innerHTML = `Selamat Tahun Baru <span class="gold-text">${TARGET_YEAR}</span>`;
      mainSubtitle.textContent = isPreviewCelebration
        ? "Mode pratinjau perayaan 2027 aktif — nikmati pesta kembang api & konfeti!"
        : "Tahun 2027 telah tiba sesuai zona waktu perangkat Anda!";

      if (!hasCelebrated) {
        hasCelebrated = true;
        triggerGrandCelebration();
      }
      return;
    }

    hasCelebrated = false;
    document.body.classList.remove("celebrating");
    confettiPieces.length = 0;
    countdownSection.classList.remove("hidden");
    celebrationBanner.classList.add("hidden");
    mainTitle.innerHTML = `Menuju Tahun Baru <span class="gold-text">${TARGET_YEAR}</span>`;
    mainSubtitle.textContent =
      "Waktu hitung mundur otomatis menyesuaikan lokasi & zona waktu perangkat Anda.";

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

  // --- Kanvas Bintang, Roket Kembang Api, dan Konfeti ---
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
    const starCount = Math.min(150, Math.floor((width * height) / 10000));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.6 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
      });
    }
  }

  function createFirework(x, y, grand = false) {
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const secondaryPalette = palettes[Math.floor(Math.random() * palettes.length)];
    const count = grand ? 72 : 48;
    const isRing = Math.random() < 0.35;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      const baseSpeed = isRing ? 4.4 : Math.random() * 4.8 + 1.8;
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
        size: Math.random() * 2.3 + 1.5,
        twinkle: Math.random() < 0.45,
      });
    }

    if (grand) {
      for (let i = 0; i < 22; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2.2 + 0.5;
        particles.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.016,
          color: "#ffffff",
          size: 1.6,
          twinkle: true,
        });
      }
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
    spawnConfetti(130);
  }

  function renderFrame() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.phase += star.speed;
        const twinkle = star.alpha + Math.sin(star.phase) * 0.22;
        ctx.fillStyle = `rgba(248, 250, 252, ${Math.max(0.08, Math.min(1, twinkle))})`;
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

  resizeCanvas();
  updateCountdown();
  setInterval(updateCountdown, 250);
  requestAnimationFrame(renderFrame);
})();
