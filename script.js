(() => {
  const TARGET_YEAR = 2027;
  const PREVIOUS_YEAR = 2026;

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const countdownSection = document.getElementById("countdown-section");
  const celebrationBanner = document.getElementById("celebration-banner");
  const mainTitle = document.getElementById("main-title");
  const mainSubtitle = document.getElementById("main-subtitle");

  const progressFill = document.getElementById("progress-fill");
  const progressTrack = document.getElementById("progress-track");
  const progressPercent = document.getElementById("progress-percent");
  const targetLocalLabel = document.getElementById("target-local-label");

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

    // Target dan awal tahun dihitung menggunakan waktu lokal perangkat,
    // sehingga otomatis mengikuti lokasi/zona waktu perangkat saat ini.
    const startOf2026 = new Date(PREVIOUS_YEAR, 0, 1, 0, 0, 0, 0);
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

    targetLocalLabel.textContent = `Target: 1 Jan ${TARGET_YEAR}, 00:00:00 (${formatUtcOffset(target2027)})`;

    const totalYearMs = target2027.getTime() - startOf2026.getTime();
    const elapsedMs = Math.max(0, Math.min(totalYearMs, now.getTime() - startOf2026.getTime()));
    const progressPct = totalYearMs > 0 ? (elapsedMs / totalYearMs) * 100 : 100;

    progressFill.style.width = `${progressPct.toFixed(4)}%`;
    progressTrack.setAttribute("aria-valuenow", progressPct.toFixed(2));
    progressPercent.textContent = `${progressPct.toFixed(4)}%`;

    const diffMs = target2027.getTime() - now.getTime();
    const isNewYearReached = diffMs <= 0 || isPreviewCelebration;

    if (isNewYearReached) {
      countdownSection.classList.add("hidden");
      celebrationBanner.classList.remove("hidden");
      mainTitle.innerHTML = `Selamat Tahun Baru <span class="gold-text">${TARGET_YEAR}</span>`;
      mainSubtitle.textContent = isPreviewCelebration
        ? "Mode pratinjau perayaan aktif. Klik kembali tombol di bawah untuk kembali ke hitung mundur."
        : "Tahun 2027 telah tiba sesuai zona waktu perangkat Anda!";

      if (!hasCelebrated) {
        hasCelebrated = true;
        launchBurstCluster(4);
      }
      return;
    }

    hasCelebrated = false;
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

  // --- Kanvas Bintang & Kembang Api ---
  const canvas = document.getElementById("sky-canvas");
  const ctx = canvas.getContext("2d");
  const stars = [];
  const particles = [];
  const colors = ["#fde68a", "#fbbf24", "#f59e0b", "#93c5fd", "#c4b5fd", "#fda4af"];

  let width = 0;
  let height = 0;
  let autoFireworkTimer = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    const starCount = Math.min(140, Math.floor((width * height) / 11000));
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

  function createFirework(x, y) {
    const count = 42;
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = Math.random() * 4.2 + 1.6;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.012,
        color,
        size: Math.random() * 2.2 + 1.4,
      });
    }
  }

  function launchBurstCluster(count = 2) {
    for (let i = 0; i < count; i++) {
      const x = width * (0.18 + Math.random() * 0.64);
      const y = height * (0.15 + Math.random() * 0.42);
      createFirework(x, y);
    }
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
        autoFireworkTimer += 1;
        if (autoFireworkTimer % 48 === 0) {
          launchBurstCluster(1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(renderFrame);
  }

  fireworksBtn.addEventListener("click", () => {
    launchBurstCluster(3);
  });

  previewBtn.addEventListener("click", () => {
    isPreviewCelebration = !isPreviewCelebration;
    previewBtn.textContent = isPreviewCelebration ? "⏳ Kembali ke Countdown" : "🎆 Pratinjau 2027";
    updateCountdown();
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    createFirework(event.clientX, event.clientY);
  });

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  updateCountdown();
  setInterval(updateCountdown, 250);
  requestAnimationFrame(renderFrame);
})();
