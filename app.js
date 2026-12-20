// --- 1. MEDICINE CHECKER ---
const medicines = [
  { name: "Paracetamol", category: "Pain & Fever", use: "Commonly used to help reduce fever and relieve mild aches or headaches." },
  { name: "Ibuprofen", category: "Pain & Fever", use: "Helps relieve mild pain, inflammation, and fever. Usually taken with food." },
  { name: "Cetirizine", category: "Allergy", use: "Non-drowsy antihistamine commonly used for sneezing, itchy eyes, or runny nose." },
  { name: "Loratadine", category: "Allergy", use: "Helps manage seasonal allergy symptoms without strong drowsiness." },
  { name: "Antacid Tablets", category: "Digestive", use: "Used for occasional heartburn or mild stomach acid discomfort." },
  { name: "Oral Rehydration Salts", category: "Digestive", use: "Helps replace water and electrolytes after sweating or mild dehydration." }
];

const medicineGrid = document.getElementById("medicineGrid");
if (medicineGrid) {
  let currentFilter = "All";
  const medSearch = document.getElementById("medSearch");

  function renderMedicines() {
    const query = (medSearch.value || "").toLowerCase();
    const filtered = medicines.filter((m) => {
      const matchesCat = currentFilter === "All" || m.category === currentFilter;
      const matchesText = m.name.toLowerCase().includes(query) || m.use.toLowerCase().includes(query);
      return matchesCat && matchesText;
    });

    medicineGrid.innerHTML = filtered.length
      ? filtered.map((m) => `
          <div class="card">
            <span class="badge">${m.category}</span>
            <h3>${m.name}</h3>
            <p style="color: var(--muted); margin-top: 8px; line-height: 1.5;">${m.use}</p>
          </div>
        `).join("")
      : `<p style="color: var(--muted);">No matching medicines found.</p>`;
  }

  medSearch.addEventListener("input", renderMedicines);
  document.querySelectorAll("[data-med-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-med-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.medFilter;
      renderMedicines();
    });
  });

  renderMedicines();
}

// --- 2. HEALTH NEWS ---
const newsArticles = [
  { title: "Why Consistent Sleep Schedules Matter", category: "Sleep", summary: "Going to bed and waking up at the same time supports better focus and daytime energy." },
  { title: "Simple Ways to Add More Fiber", category: "Nutrition", summary: "Fruits, oats, beans, and vegetables help support steady digestion and energy." },
  { title: "Short Walks Boost Afternoon Focus", category: "Fitness", summary: "Even a 10-minute walk can refresh your mind and reduce stiffness from sitting." },
  { title: "Hydration & Study Performance", category: "Nutrition", summary: "Mild dehydration can make it harder to concentrate—keep a water bottle nearby." }
];

const newsGrid = document.getElementById("newsGrid");
if (newsGrid) {
  function renderNews(filter = "All") {
    const filtered = newsArticles.filter((n) => filter === "All" || n.category === filter);
    newsGrid.innerHTML = filtered.map((n) => `
      <div class="card">
        <span class="badge">${n.category}</span>
        <h3>${n.title}</h3>
        <p style="color: var(--muted); margin-top: 8px; line-height: 1.5;">${n.summary}</p>
      </div>
    `).join("");
  }

  document.querySelectorAll("[data-news-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-news-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderNews(btn.dataset.newsFilter);
    });
  });

  renderNews();
}

// --- 3. HEALTH ADVICE CHECKLIST ---
const checklistContainer = document.getElementById("checklistContainer");
if (checklistContainer) {
  const habits = [
    "Drink enough water today",
    "Eat at least one serving of fruit or vegetables",
    "Take short screen breaks",
    "Move or stretch for 20+ minutes",
    "Aim for a calm wind-down before bed"
  ];

  checklistContainer.innerHTML = habits.map((habit, i) => `
    <label class="checklist-item">
      <input type="checkbox" data-habit="${i}" />
      <span>${habit}</span>
    </label>
  `).join("");

  const checkboxes = checklistContainer.querySelectorAll("input[type='checkbox']");
  const progressText = document.getElementById("checklistProgressText");
  const progressFill = document.getElementById("checklistProgressFill");

  function updateProgress() {
    const checked = checklistContainer.querySelectorAll("input:checked").length;
    const pct = Math.round((checked / habits.length) * 100);
    progressText.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
  }

  checkboxes.forEach((cb) => cb.addEventListener("change", updateProgress));
}

// --- 4. HEARTBEAT CHECKER & ECG CANVAS ---
const heartBtn = document.getElementById("heartBtn");
const bpmValue = document.getElementById("bpmValue");
const bpmStatus = document.getElementById("bpmStatus");
const resetBpmBtn = document.getElementById("resetBpmBtn");
const ecgCanvas = document.getElementById("ecgCanvas");

if (heartBtn && ecgCanvas) {
  let taps = [];
  const ctx = ecgCanvas.getContext("2d");
  let x = 0;
  let spike = 0;

  function drawECG() {
    ctx.fillStyle = "rgba(30, 41, 59, 0.08)";
    ctx.fillRect(x, 0, 8, ecgCanvas.height);

    ctx.strokeStyle = "#ef5350";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const mid = ecgCanvas.height / 2;
    const y = mid - spike;
    ctx.moveTo(x - 4, mid);
    ctx.lineTo(x, y);
    ctx.stroke();

    spike *= 0.72;
    x = (x + 4) % ecgCanvas.width;
    if (x === 0) ctx.clearRect(0, 0, ecgCanvas.width, ecgCanvas.height);

    requestAnimationFrame(drawECG);
  }
  drawECG();

  function registerTap() {
    const now = Date.now();
    taps.push(now);
    if (taps.length > 8) taps.shift();

    heartBtn.classList.add("pulse");
    setTimeout(() => heartBtn.classList.remove("pulse"), 120);
    spike = 48;

    if (taps.length >= 3) {
      let totalDiff = 0;
      for (let i = 1; i < taps.length; i++) {
        totalDiff += taps[i] - taps[i - 1];
      }
      const avgMs = totalDiff / (taps.length - 1);
      const bpm = Math.round(60000 / avgMs);
      bpmValue.textContent = bpm;

      if (bpm < 60) bpmStatus.textContent = "Low / Relaxed resting pace";
      else if (bpm <= 100) bpmStatus.textContent = "Typical resting range (60–100 BPM)";
      else bpmStatus.textContent = "Elevated pace (normal during activity or stress)";
    } else {
      bpmStatus.textContent = `Tap ${3 - taps.length} more time(s)...`;
    }
  }

  heartBtn.addEventListener("click", registerTap);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      registerTap();
    }
  });

  resetBpmBtn.addEventListener("click", () => {
    taps = [];
    bpmValue.textContent = "--";
    bpmStatus.textContent = "Tap at least 3 times to calculate BPM";
  });
}