// LabKu — Sistem Peminjaman Alat Lab Kampus
// Data peminjaman dan tema disimpan di localStorage browser, jadi projek
// ini bisa berjalan tanpa server dan dipublikasikan lewat GitHub Pages.

const STORAGE_KEY = "labku-loans-v1";
const THEME_KEY = "labku-theme";

const tools = [
  { id: "laptop", name: "Laptop ASUS Vivobook", category: "Komputer", total: 10, condition: "Baik", icon: "laptop", description: "Untuk praktikum pemrograman dan presentasi." },
  { id: "proyektor", name: "Proyektor Epson", category: "Multimedia", total: 4, condition: "Baik", icon: "projector", description: "Untuk presentasi kelas dan seminar." },
  { id: "router", name: "Router MikroTik", category: "Jaringan", total: 8, condition: "Baik", icon: "router", description: "Untuk praktikum konfigurasi jaringan." },
  { id: "switch", name: "Switch 24 Port", category: "Jaringan", total: 6, condition: "Baik", icon: "switch", description: "Untuk membangun topologi LAN." },
  { id: "lan-tester", name: "LAN Tester", category: "Jaringan", total: 12, condition: "Baik", icon: "tester", description: "Untuk mengecek kabel UTP dan konektor RJ45." },
  { id: "multimeter", name: "Multimeter Digital", category: "Elektronik", total: 9, condition: "Baik", icon: "multimeter", description: "Untuk mengukur tegangan, arus, dan resistansi." },
  { id: "arduino", name: "Arduino Uno", category: "Elektronik", total: 15, condition: "Baik", icon: "arduino", description: "Untuk praktikum mikrokontroler dan IoT." },
  { id: "kamera", name: "Kamera DSLR Canon", category: "Multimedia", total: 3, condition: "Baik", icon: "camera", description: "Untuk dokumentasi acara kampus." },
];

const toolIcons = {
  laptop: '<rect x="14" y="14" width="36" height="26" rx="3"></rect><path d="M8 48h48l-5 6H13z"></path><path d="M24 27h16"></path>',
  projector: '<rect x="10" y="22" width="44" height="24" rx="5"></rect><circle cx="32" cy="34" r="8"></circle><circle cx="32" cy="34" r="3"></circle><path d="M20 54l4-8M44 54l-4-8"></path>',
  router: '<rect x="10" y="38" width="44" height="14" rx="4"></rect><path d="M20 38V20M44 38V20"></path><circle cx="20" cy="16" r="3"></circle><circle cx="44" cy="16" r="3"></circle><path d="M18 45h.01M27 45h.01M42 45h8"></path>',
  switch: '<rect x="8" y="24" width="48" height="20" rx="4"></rect><path d="M16 34h6M28 34h6M40 34h6M16 44v8M32 44v8M48 44v8"></path><circle cx="16" cy="56" r="3"></circle><circle cx="32" cy="56" r="3"></circle><circle cx="48" cy="56" r="3"></circle>',
  tester: '<rect x="18" y="8" width="28" height="48" rx="6"></rect><path d="M26 20h12M26 30l4 4 8-9M26 46h12"></path>',
  multimeter: '<rect x="18" y="6" width="28" height="52" rx="7"></rect><rect x="25" y="14" width="14" height="10" rx="2"></rect><circle cx="32" cy="39" r="9"></circle><path d="M32 39l6-6M26 52h.01M38 52h.01"></path>',
  arduino: '<rect x="12" y="16" width="40" height="32" rx="5"></rect><rect x="25" y="27" width="14" height="12" rx="2"></rect><path d="M20 16V8M32 16V8M44 16V8M20 56v-8M32 56v-8M44 56v-8M12 28H5M12 40H5M59 28h-7M59 40h-7"></path>',
  camera: '<path d="M12 22h9l4-7h14l4 7h9a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4z"></path><circle cx="32" cy="39" r="11"></circle><circle cx="32" cy="39" r="5"></circle><path d="M47 29h.01"></path>',
};

const categoryOptions = [
  { value: "semua", label: "Semua" },
  { value: "Komputer", label: "Komputer" },
  { value: "Jaringan", label: "Jaringan" },
  { value: "Elektronik", label: "Elektronik" },
  { value: "Multimedia", label: "Multimedia" },
];

const availabilityOptions = [
  { value: "semua", label: "Semua Status" },
  { value: "tersedia", label: "✓ Tersedia" },
  { value: "habis", label: "✕ Habis Dipinjam" },
];

const loanOptions = [
  { value: "semua", label: "Semua Status" },
  { value: "dipinjam", label: "◷ Sedang Dipinjam" },
  { value: "terlambat", label: "⚠ Terlambat" },
  { value: "kembali", label: "✓ Sudah Kembali" },
];

const elements = {
  themeToggle: document.querySelector("#themeToggle"),
  themeIcon: document.querySelector("#themeIcon"),
  themeLabel: document.querySelector("#themeLabel"),
  heroSearchForm: document.querySelector("#heroSearchForm"),
  heroSearchInput: document.querySelector("#heroSearchInput"),
  heroAvailable: document.querySelector("#heroAvailable"),
  heroProgress: document.querySelector("#heroProgress"),
  heroSummary: document.querySelector("#heroSummary"),
  statTotal: document.querySelector("#statTotal"),
  statAvailable: document.querySelector("#statAvailable"),
  statBorrowed: document.querySelector("#statBorrowed"),
  statOverdue: document.querySelector("#statOverdue"),
  categoryChart: document.querySelector("#categoryChart"),
  popularChart: document.querySelector("#popularChart"),
  searchInput: document.querySelector("#searchInput"),
  categoryChips: document.querySelector("#categoryChips"),
  availabilityChips: document.querySelector("#availabilityChips"),
  toolGrid: document.querySelector("#toolGrid"),
  toolEmpty: document.querySelector("#toolEmpty"),
  borrowForm: document.querySelector("#borrowForm"),
  borrowerName: document.querySelector("#borrowerName"),
  borrowerId: document.querySelector("#borrowerId"),
  toolSelect: document.querySelector("#toolSelect"),
  borrowDate: document.querySelector("#borrowDate"),
  returnDate: document.querySelector("#returnDate"),
  purpose: document.querySelector("#purpose"),
  borrowSummary: document.querySelector("#borrowSummary"),
  prevStepButton: document.querySelector("#prevStepButton"),
  nextStepButton: document.querySelector("#nextStepButton"),
  submitBorrowButton: document.querySelector("#submitBorrowButton"),
  loanChips: document.querySelector("#loanChips"),
  loanTableBody: document.querySelector("#loanTableBody"),
  loanCards: document.querySelector("#loanCards"),
  loanEmpty: document.querySelector("#loanEmpty"),
  resetButton: document.querySelector("#resetButton"),
  toast: document.querySelector("#toast"),
  toastMessage: document.querySelector("#toastMessage"),
  toastUndoButton: document.querySelector("#toastUndoButton"),
};

const fieldErrors = {
  borrowerName: document.querySelector("#errorBorrowerName"),
  borrowerId: document.querySelector("#errorBorrowerId"),
  toolSelect: document.querySelector("#errorToolSelect"),
  purpose: document.querySelector("#errorPurpose"),
  borrowDate: document.querySelector("#errorBorrowDate"),
  returnDate: document.querySelector("#errorReturnDate"),
};

let loans = loadLoans();
let selectedCategory = "semua";
let selectedAvailability = "semua";
let selectedLoanStatus = "semua";
let currentStep = 1;
let toastTimer;
let deletedLoan = null;
let hasAnimatedStats = false;

function dateWithOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toInputDate(date);
}

function toInputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysUntil(dateValue) {
  const today = new Date(`${toInputDate(new Date())}T00:00:00`);
  const target = new Date(`${dateValue}T00:00:00`);
  return Math.round((target - today) / 86400000);
}

function createSeedLoans() {
  return [
    {
      id: crypto.randomUUID(),
      borrowerName: "Rahmat Irfan",
      borrowerId: "422510175",
      toolId: "router",
      borrowDate: dateWithOffset(-1),
      returnDate: dateWithOffset(1),
      purpose: "Praktikum konfigurasi router",
      returned: false,
    },
    {
      id: crypto.randomUUID(),
      borrowerName: "Sinta Maharani",
      borrowerId: "422510188",
      toolId: "kamera",
      borrowDate: dateWithOffset(-5),
      returnDate: dateWithOffset(-2),
      purpose: "Dokumentasi kegiatan kampus",
      returned: false,
    },
    {
      id: crypto.randomUUID(),
      borrowerName: "Budi Santoso",
      borrowerId: "422510201",
      toolId: "arduino",
      borrowDate: dateWithOffset(-7),
      returnDate: dateWithOffset(-5),
      purpose: "Projek mikrokontroler",
      returned: true,
    },
  ];
}

function loadLoans() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createSeedLoans();
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : createSeedLoans();
  } catch {
    return createSeedLoans();
  }
}

function saveLoans() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
}

function getTool(toolId) {
  return tools.find((tool) => tool.id === toolId);
}

function activeLoanCount(toolId) {
  return loans.filter((loan) => loan.toolId === toolId && !loan.returned).length;
}

function availableStock(tool) {
  return Math.max(tool.total - activeLoanCount(tool.id), 0);
}

function loanStatus(loan) {
  if (loan.returned) return "kembali";
  return daysUntil(loan.returnDate) < 0 ? "terlambat" : "dipinjam";
}

function statusInfo(loan) {
  if (loan.returned) {
    return { label: "✓ Sudah Kembali", className: "returned" };
  }

  const days = daysUntil(loan.returnDate);
  if (days < 0) {
    const overdueDays = Math.abs(days);
    return {
      label: `⚠ Terlambat ${overdueDays} hari`,
      className: "overdue",
    };
  }
  if (days === 0) {
    return { label: "◷ Kembali hari ini", className: "due-today" };
  }
  if (days === 1) {
    return { label: "⚠ Kembali besok (H-1)", className: "due-soon" };
  }
  return {
    label: `◷ Kembali ${days} hari lagi`,
    className: "borrowed",
  };
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";
}

function showToast(message, withUndo = false) {
  elements.toastMessage.textContent = message;
  elements.toastUndoButton.hidden = !withUndo;
  elements.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elements.toast.hidden = true;
    deletedLoan = null;
  }, withUndo ? 6000 : 3200);
}

function animateNumber(element, target) {
  if (hasAnimatedStats || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = target;
    return;
  }

  const duration = 650;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    element.textContent = Math.round(target * progress);
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function renderDashboard() {
  const total = tools.reduce((sum, tool) => sum + tool.total, 0);
  const available = tools.reduce((sum, tool) => sum + availableStock(tool), 0);
  const borrowed = loans.filter((loan) => !loan.returned).length;
  const overdue = loans.filter((loan) => loanStatus(loan) === "terlambat").length;

  animateNumber(elements.statTotal, total);
  animateNumber(elements.statAvailable, available);
  animateNumber(elements.statBorrowed, borrowed);
  animateNumber(elements.statOverdue, overdue);
  animateNumber(elements.heroAvailable, available);
  elements.heroProgress.style.width = total ? `${(available / total) * 100}%` : "0%";
  elements.heroSummary.textContent = `${available} dari ${total} unit tersedia, ${overdue} peminjaman terlambat.`;
  hasAnimatedStats = true;

  renderCharts();
}

function barRow(label, valueText, percent) {
  return `
    <div class="bar-row">
      <div class="bar-label">
        <strong>${escapeHtml(label)}</strong>
        <span>${escapeHtml(valueText)}</span>
      </div>
      <div class="bar-track" aria-hidden="true">
        <div class="bar-fill" style="width: ${Math.max(0, Math.min(percent, 100))}%"></div>
      </div>
    </div>
  `;
}

function renderCharts() {
  const categories = [...new Set(tools.map((tool) => tool.category))];
  elements.categoryChart.innerHTML = categories
    .map((category) => {
      const categoryTools = tools.filter((tool) => tool.category === category);
      const total = categoryTools.reduce((sum, tool) => sum + tool.total, 0);
      const available = categoryTools.reduce((sum, tool) => sum + availableStock(tool), 0);
      const percent = total ? (available / total) * 100 : 0;
      return barRow(category, `${available} / ${total} tersedia`, percent);
    })
    .join("");

  const popularTools = tools
    .map((tool) => ({
      tool,
      count: loans.filter((loan) => loan.toolId === tool.id).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const maxCount = Math.max(...popularTools.map((item) => item.count), 1);

  elements.popularChart.innerHTML = popularTools
    .map(({ tool, count }) =>
      barRow(tool.name, `${count} kali dipinjam`, (count / maxCount) * 100),
    )
    .join("");
}

function renderChips(container, options, selectedValue, dataName) {
  container.innerHTML = options
    .map(
      (option) => `
        <button
          class="chip ${option.value === selectedValue ? "active" : ""}"
          type="button"
          data-${dataName}="${option.value}"
          aria-pressed="${option.value === selectedValue}"
        >${escapeHtml(option.label)}</button>
      `,
    )
    .join("");
}

function renderFilterChips() {
  renderChips(elements.categoryChips, categoryOptions, selectedCategory, "category");
  renderChips(
    elements.availabilityChips,
    availabilityOptions,
    selectedAvailability,
    "availability",
  );
  renderChips(elements.loanChips, loanOptions, selectedLoanStatus, "loan-status");
}

function renderTools() {
  const keyword = elements.searchInput.value.trim().toLowerCase();

  const filteredTools = tools.filter((tool) => {
    const stock = availableStock(tool);
    const matchesKeyword = tool.name.toLowerCase().includes(keyword);
    const matchesCategory =
      selectedCategory === "semua" || tool.category === selectedCategory;
    const matchesAvailability =
      selectedAvailability === "semua" ||
      (selectedAvailability === "tersedia" && stock > 0) ||
      (selectedAvailability === "habis" && stock === 0);
    return matchesKeyword && matchesCategory && matchesAvailability;
  });

  elements.toolGrid.innerHTML = filteredTools
    .map((tool) => {
      const stock = availableStock(tool);
      const isAvailable = stock > 0;
      return `
        <article class="tool-card">
          <div class="tool-visual" aria-hidden="true">
            <svg viewBox="0 0 64 64">${toolIcons[tool.icon]}</svg>
          </div>
          <div class="tool-body">
            <div class="tool-meta">
              <span class="badge category">${escapeHtml(tool.category)}</span>
              <span class="badge ${isAvailable ? "available" : "unavailable"}">
                ${isAvailable ? "✓ Tersedia" : "✕ Habis Dipinjam"}
              </span>
            </div>
            <h3>${escapeHtml(tool.name)}</h3>
            <p>${escapeHtml(tool.description)}</p>
            <div class="stock-line">
              <span>Stok tersedia</span>
              <strong>${stock} / ${tool.total}</strong>
            </div>
            <div class="stock-line">
              <span>Kondisi</span>
              <strong>${escapeHtml(tool.condition)}</strong>
            </div>
            <button
              class="button ${isAvailable ? "primary" : "ghost"} full"
              type="button"
              data-borrow-tool="${tool.id}"
              ${isAvailable ? "" : "disabled"}
            >${isAvailable ? "Pinjam Alat Ini" : "Stok Habis"}</button>
          </div>
        </article>
      `;
    })
    .join("");

  elements.toolEmpty.hidden = filteredTools.length > 0;
}

function renderToolOptions() {
  const previousValue = elements.toolSelect.value;
  const availableTools = tools.filter((tool) => availableStock(tool) > 0);

  elements.toolSelect.innerHTML = availableTools.length
    ? availableTools
        .map(
          (tool) =>
            `<option value="${tool.id}">${escapeHtml(tool.name)} — sisa ${availableStock(tool)}</option>`,
        )
        .join("")
    : '<option value="">Semua alat sedang habis dipinjam</option>';

  if (availableTools.some((tool) => tool.id === previousValue)) {
    elements.toolSelect.value = previousValue;
  }
}

function statusBadge(loan) {
  const info = statusInfo(loan);
  return `<span class="badge ${info.className}">${escapeHtml(info.label)}</span>`;
}

function loanActions(loan) {
  return `
    <div class="row-actions">
      ${loan.returned ? "" : `<button class="mini-button return" type="button" data-action="return" data-id="${loan.id}">✓ Tandai Kembali</button>`}
      <button class="mini-button delete" type="button" data-action="delete" data-id="${loan.id}">Hapus</button>
    </div>
  `;
}

function renderLoans() {
  const filteredLoans = loans
    .filter(
      (loan) => selectedLoanStatus === "semua" || loanStatus(loan) === selectedLoanStatus,
    )
    .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate));

  elements.loanTableBody.innerHTML = filteredLoans
    .map((loan) => {
      const tool = getTool(loan.toolId);
      return `
        <tr>
          <td>
            <div class="borrower-cell">
              <span class="avatar" aria-hidden="true">${escapeHtml(initials(loan.borrowerName))}</span>
              <span>
                <strong>${escapeHtml(loan.borrowerName)}</strong>
                <small>NIM ${escapeHtml(loan.borrowerId)}</small>
              </span>
            </div>
          </td>
          <td>
            <strong>${escapeHtml(tool ? tool.name : "Alat tidak ditemukan")}</strong>
            <small>${escapeHtml(loan.purpose)}</small>
          </td>
          <td>${formatDate(loan.borrowDate)}</td>
          <td>${formatDate(loan.returnDate)}</td>
          <td>${statusBadge(loan)}</td>
          <td>${loanActions(loan)}</td>
        </tr>
      `;
    })
    .join("");

  elements.loanCards.innerHTML = filteredLoans
    .map((loan) => {
      const tool = getTool(loan.toolId);
      return `
        <article class="loan-card">
          <div class="loan-card-head">
            <div class="borrower-cell">
              <span class="avatar" aria-hidden="true">${escapeHtml(initials(loan.borrowerName))}</span>
              <span>
                <strong>${escapeHtml(loan.borrowerName)}</strong>
                <small>NIM ${escapeHtml(loan.borrowerId)}</small>
              </span>
            </div>
            ${statusBadge(loan)}
          </div>
          <h3>${escapeHtml(tool ? tool.name : "Alat tidak ditemukan")}</h3>
          <p>${escapeHtml(loan.purpose)}</p>
          <div class="loan-card-dates">
            <div><span>Tanggal Pinjam</span><strong>${formatDate(loan.borrowDate)}</strong></div>
            <div><span>Tanggal Kembali</span><strong>${formatDate(loan.returnDate)}</strong></div>
          </div>
          ${loanActions(loan)}
        </article>
      `;
    })
    .join("");

  elements.loanEmpty.hidden = filteredLoans.length > 0;
}

function render() {
  renderFilterChips();
  renderDashboard();
  renderTools();
  renderToolOptions();
  renderLoans();
  updateSummary();
}

function setDefaultDates() {
  elements.borrowDate.value = dateWithOffset(0);
  elements.returnDate.value = dateWithOffset(3);
}

function setFieldError(fieldName, message) {
  const input = elements[fieldName];
  const error = fieldErrors[fieldName];
  if (!input || !error) return;
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
  error.textContent = message;
  error.hidden = !message;
}

function clearFieldErrors() {
  Object.keys(fieldErrors).forEach((fieldName) => setFieldError(fieldName, ""));
}

function validateStep(step) {
  let isValid = true;

  if (step === 1) {
    const name = elements.borrowerName.value.trim();
    const nim = elements.borrowerId.value.trim();

    setFieldError(
      "borrowerName",
      name.length >= 3 ? "" : "Nama mahasiswa minimal 3 karakter.",
    );
    setFieldError(
      "borrowerId",
      /^\d{6,15}$/.test(nim)
        ? ""
        : "NIM harus berupa angka dengan panjang 6 sampai 15 digit.",
    );
    isValid = name.length >= 3 && /^\d{6,15}$/.test(nim);
  }

  if (step === 2) {
    const tool = getTool(elements.toolSelect.value);
    const purpose = elements.purpose.value.trim();
    const toolIsValid = Boolean(tool && availableStock(tool) > 0);

    setFieldError(
      "toolSelect",
      toolIsValid ? "" : "Alat yang dipilih sudah tidak tersedia.",
    );
    setFieldError(
      "purpose",
      purpose.length >= 5 ? "" : "Keperluan peminjaman minimal 5 karakter.",
    );
    isValid = toolIsValid && purpose.length >= 5;
  }

  if (step === 3) {
    const borrowDate = elements.borrowDate.value;
    const returnDate = elements.returnDate.value;

    setFieldError("borrowDate", borrowDate ? "" : "Tanggal pinjam wajib diisi.");
    setFieldError(
      "returnDate",
      !returnDate
        ? "Tanggal kembali wajib diisi."
        : returnDate < borrowDate
          ? "Tanggal kembali tidak boleh sebelum tanggal pinjam."
          : "",
    );
    isValid = Boolean(borrowDate && returnDate && returnDate >= borrowDate);
  }

  return isValid;
}

function updateSummary() {
  const tool = getTool(elements.toolSelect.value);
  const rows = [
    ["Nama", elements.borrowerName.value.trim() || "-"],
    ["NIM", elements.borrowerId.value.trim() || "-"],
    ["Alat", tool ? tool.name : "-"],
    ["Keperluan", elements.purpose.value.trim() || "-"],
    ["Tanggal Pinjam", formatDate(elements.borrowDate.value)],
    ["Tanggal Kembali", formatDate(elements.returnDate.value)],
  ];

  elements.borrowSummary.innerHTML = rows
    .map(
      ([label, value]) => `
        <div>
          <dt>${escapeHtml(label)}</dt>
          <dd>${escapeHtml(value)}</dd>
        </div>
      `,
    )
    .join("");
}

function goToStep(step) {
  currentStep = Math.max(1, Math.min(step, 3));

  document.querySelectorAll("[data-step]").forEach((panel) => {
    const isActive = Number(panel.dataset.step) === currentStep;
    panel.hidden = !isActive;
    panel.classList.toggle("active", isActive);
  });

  document.querySelectorAll("[data-step-indicator]").forEach((indicator) => {
    const indicatorStep = Number(indicator.dataset.stepIndicator);
    indicator.classList.toggle("active", indicatorStep === currentStep);
    indicator.classList.toggle("done", indicatorStep < currentStep);
  });

  elements.prevStepButton.hidden = currentStep === 1;
  elements.nextStepButton.hidden = currentStep === 3;
  elements.submitBorrowButton.hidden = currentStep !== 3;
  updateSummary();
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  elements.themeToggle.setAttribute("aria-pressed", String(isDark));
  elements.themeIcon.textContent = isDark ? "☀️" : "🌙";
  elements.themeLabel.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Tema tetap diterapkan walaupun localStorage tidak tersedia.
  }
}

elements.themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});

elements.heroSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  elements.searchInput.value = elements.heroSearchInput.value.trim();
  renderTools();
  document.querySelector("#alat").scrollIntoView({ behavior: "smooth" });
});

elements.searchInput.addEventListener("input", () => {
  elements.heroSearchInput.value = elements.searchInput.value;
  renderTools();
});

elements.categoryChips.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderFilterChips();
  renderTools();
});

elements.availabilityChips.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-availability]");
  if (!button) return;
  selectedAvailability = button.dataset.availability;
  renderFilterChips();
  renderTools();
});

elements.loanChips.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-loan-status]");
  if (!button) return;
  selectedLoanStatus = button.dataset.loanStatus;
  renderFilterChips();
  renderLoans();
});

elements.toolGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-borrow-tool]");
  if (!button || button.disabled) return;

  const tool = getTool(button.dataset.borrowTool);
  if (!tool) return;

  renderToolOptions();
  elements.toolSelect.value = tool.id;
  setFieldError("toolSelect", "");
  goToStep(1);
  document.querySelector("#pinjam").scrollIntoView({ behavior: "smooth" });
  showToast(`${tool.name} dipilih. Tinggal isi data mahasiswa.`);
  setTimeout(() => elements.borrowerName.focus({ preventScroll: true }), 450);
});

elements.nextStepButton.addEventListener("click", () => {
  if (!validateStep(currentStep)) return;
  goToStep(currentStep + 1);
});

elements.prevStepButton.addEventListener("click", () => {
  goToStep(currentStep - 1);
});

elements.borrowForm.addEventListener("input", updateSummary);
elements.borrowForm.addEventListener("change", updateSummary);

elements.borrowForm.addEventListener("submit", (event) => {
  event.preventDefault();

  for (const step of [1, 2, 3]) {
    if (!validateStep(step)) {
      goToStep(step);
      return;
    }
  }

  const tool = getTool(elements.toolSelect.value);
  loans.unshift({
    id: crypto.randomUUID(),
    borrowerName: elements.borrowerName.value.trim(),
    borrowerId: elements.borrowerId.value.trim(),
    toolId: tool.id,
    borrowDate: elements.borrowDate.value,
    returnDate: elements.returnDate.value,
    purpose: elements.purpose.value.trim(),
    returned: false,
  });

  saveLoans();
  elements.borrowForm.reset();
  clearFieldErrors();
  setDefaultDates();
  goToStep(1);
  render();
  showToast(`Peminjaman ${tool.name} berhasil disimpan.`);
  document.querySelector("#riwayat").scrollIntoView({ behavior: "smooth" });
});

function handleLoanAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const loanIndex = loans.findIndex((item) => item.id === button.dataset.id);
  if (loanIndex < 0) return;
  const loan = loans[loanIndex];

  if (button.dataset.action === "return") {
    loan.returned = true;
    deletedLoan = null;
    showToast("Alat berhasil ditandai sudah kembali.");
  }

  if (button.dataset.action === "delete") {
    deletedLoan = { loan, index: loanIndex };
    loans.splice(loanIndex, 1);
    showToast("Data peminjaman dihapus.", true);
  }

  saveLoans();
  render();
}

elements.loanTableBody.addEventListener("click", handleLoanAction);
elements.loanCards.addEventListener("click", handleLoanAction);

elements.toastUndoButton.addEventListener("click", () => {
  if (!deletedLoan) return;
  loans.splice(Math.min(deletedLoan.index, loans.length), 0, deletedLoan.loan);
  deletedLoan = null;
  saveLoans();
  render();
  showToast("Penghapusan dibatalkan. Data kembali lagi.");
});

elements.resetButton.addEventListener("click", () => {
  loans = createSeedLoans();
  deletedLoan = null;
  saveLoans();
  render();
  showToast("Data demo berhasil direset.");
});

applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
setDefaultDates();
saveLoans();
goToStep(1);
render();
