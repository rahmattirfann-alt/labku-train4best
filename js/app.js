// LabKu — Sistem Peminjaman Alat Lab Kampus
// Di hosting PHP, data alat dan peminjaman dibaca dari MySQL lewat api.php.
// Di GitHub Pages (tanpa PHP), aplikasi otomatis memakai mode demo
// localStorage agar tetap bisa dibuka dan dipresentasikan.

const STORAGE_KEY = "labku-loans-v1";
const THEME_KEY = "labku-theme-v2";
const API_BASE = window.LABKU_API_BASE || "api.php";
const SESSION_KEY = "labku-session-v1";
const TOOLS_KEY = "labku-tools-v1";

function currentUser() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

const sessionUser = currentUser();
const currentPage = window.location.pathname.split("/").pop() || "index.html";
const loginRequiredPages = new Set(["pinjam.html", "admin.html"]);
if (!sessionUser && loginRequiredPages.has(currentPage)) {
  window.location.replace(`login.html?next=${encodeURIComponent(currentPage)}`);
}
const isAdmin = sessionUser?.role === "admin";
const isGuest = !sessionUser;
let apiMode = false;

let tools = [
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
  { value: "tersedia", label: "Tersedia", icon: "check" },
  { value: "habis", label: "Habis Dipinjam", icon: "x" },
];

const loanOptions = [
  { value: "semua", label: "Semua Status" },
  { value: "dipinjam", label: "Sedang Dipinjam", icon: "clock" },
  { value: "terlambat", label: "Terlambat", icon: "alert" },
  { value: "kembali", label: "Sudah Kembali", icon: "check" },
];

try {
  const savedTools = JSON.parse(localStorage.getItem(TOOLS_KEY) || "null");
  if (Array.isArray(savedTools) && savedTools.length) tools = savedTools;
} catch {
  // Pakai data alat bawaan.
}

function saveToolsDemo() {
  if (apiMode) return;
  try {
    localStorage.setItem(TOOLS_KEY, JSON.stringify(tools));
  } catch {
    // Abaikan bila localStorage tidak tersedia.
  }
}

const toolSpecs = {
  laptop: "Intel Core i5, RAM 16 GB, SSD 512 GB",
  proyektor: "3LCD, 3600 lumens, HDMI dan VGA",
  router: "RouterOS, 5 port Gigabit, Wi-Fi dual band",
  switch: "24 port Gigabit, unmanaged",
  "lan-tester": "Tes kabel UTP, STP, dan konektor RJ45",
  multimeter: "True RMS, tegangan, arus, dan resistansi",
  arduino: "ATmega328P, 14 pin digital, 6 pin analog",
  kamera: "Sensor APS-C, lensa kit 18-55mm",
};

const elements = {
  commandButton: document.querySelector("#commandButton"),
  sidebarCommandButton: document.querySelector("#sidebarCommandButton"),
  notificationButton: document.querySelector("#notificationButton"),
  notificationBadge: document.querySelector("#notificationBadge"),
  notificationPanel: document.querySelector("#notificationPanel"),
  notificationList: document.querySelector("#notificationList"),
  dueTodayList: document.querySelector("#dueTodayList"),
  overdueList: document.querySelector("#overdueList"),
  recentActivityList: document.querySelector("#recentActivityList"),
  popularList: document.querySelector("#popularList"),
  weekCalendar: document.querySelector("#weekCalendar"),
  exportCsvButton: document.querySelector("#exportCsvButton"),
  toolDialog: document.querySelector("#toolDialog"),
  toolDialogContent: document.querySelector("#toolDialogContent"),
  toolDialogClose: document.querySelector("#toolDialogClose"),
  commandDialog: document.querySelector("#commandDialog"),
  commandInput: document.querySelector("#commandInput"),
  commandResults: document.querySelector("#commandResults"),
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

function on(element, eventName, handler) {
  if (element) element.addEventListener(eventName, handler);
}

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
  if (apiMode) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
  } catch {
    // Mode demo tetap berjalan walaupun localStorage tidak tersedia.
  }
}

async function apiRequest(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      throw new Error(payload?.message || "API database tidak tersedia.");
    }
    return payload.data;
  } finally {
    clearTimeout(timeout);
  }
}

async function initializeDatabase() {
  try {
    const [remoteTools, remoteLoans] = await Promise.all([
      apiRequest("?resource=tools"),
      apiRequest("?resource=loans"),
    ]);
    if (!Array.isArray(remoteTools) || !Array.isArray(remoteLoans) || !remoteTools.length) {
      throw new Error("Data database kosong.");
    }
    tools = remoteTools;
    remoteTools.forEach((tool) => {
      if (tool.specs) toolSpecs[tool.id] = tool.specs;
    });
    loans = remoteLoans;
    apiMode = true;
    if (elements.resetButton) elements.resetButton.hidden = true;
    render();
  } catch {
    apiMode = false;
  }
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

function icon(name, className = "icon") {
  return `<svg class="${className}" aria-hidden="true" focusable="false"><use href="#icon-${name}"/></svg>`;
}

function statusInfo(loan) {
  if (loan.returned) {
    return { label: "Sudah Kembali", className: "returned", icon: "check" };
  }

  const days = daysUntil(loan.returnDate);
  if (days < 0) {
    const overdueDays = Math.abs(days);
    return {
      label: `Terlambat ${overdueDays} hari`,
      className: "overdue",
      icon: "alert",
    };
  }
  if (days === 0) {
    return { label: "Kembali hari ini", className: "due-today", icon: "clock" };
  }
  if (days === 1) {
    return { label: "Kembali besok (H-1)", className: "due-soon", icon: "alert" };
  }
  return {
    label: `Kembali ${days} hari lagi`,
    className: "borrowed",
    icon: "clock",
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

function displayBorrowerId(loan) {
  const value = String(loan.borrowerId || "");
  if (!isGuest || value.length <= 6) return value;
  return `${value.slice(0, 4)}••••${value.slice(-2)}`;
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
  if (!elements.statTotal) return;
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
  if (!elements.categoryChart || !elements.popularChart) return;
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
  if (!container) return;
  container.innerHTML = options
    .map(
      (option) => `
        <button
          class="chip ${option.value === selectedValue ? "active" : ""}"
          type="button"
          data-${dataName}="${option.value}"
          aria-pressed="${option.value === selectedValue}"
        >${option.icon ? icon(option.icon, "icon icon-small") : ""}${escapeHtml(option.label)}</button>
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
  if (!elements.toolGrid) return;
  const keyword = (elements.searchInput?.value || "").trim().toLowerCase();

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
          <div class="tool-visual ${tool.category.toLowerCase()}" aria-hidden="true">
            <svg viewBox="0 0 64 64">${toolIcons[tool.icon]}</svg>
          </div>
          <div class="tool-body">
            <div class="tool-meta">
              <span class="badge category">${escapeHtml(tool.category)}</span>
              <span class="badge ${isAvailable ? "available" : "unavailable"}">
                ${icon(isAvailable ? "check" : "x", "icon icon-small")}${isAvailable ? "Tersedia" : "Habis Dipinjam"}
              </span>
            </div>
            <h3>${escapeHtml(tool.name)}</h3>
            <p>${escapeHtml(tool.description)}</p>
            <div class="stock-line">
              <span>Stok tersedia</span>
              <strong>${stock} / ${tool.total}</strong>
            </div>
            <div class="stock-progress" aria-hidden="true">
              <span style="width: ${tool.total ? (stock / tool.total) * 100 : 0}%"></span>
            </div>
            ${isAvailable && stock <= 2 ? `<p class="low-stock">${icon("alert", "icon icon-small")} Sisa ${stock}, buruan sebelum habis</p>` : ""}
            <div class="stock-line">
              <span>Kondisi</span>
              <strong>${escapeHtml(tool.condition)}</strong>
            </div>
            <div class="tool-actions">
              <button
                class="button ${isAvailable ? "primary" : "ghost"}"
                type="button"
                data-borrow-tool="${tool.id}"
                ${isAvailable ? "" : "disabled"}
              >${isAvailable ? "Pinjam Alat Ini" : "Stok Habis"}</button>
              <button class="button ghost" type="button" data-detail-tool="${tool.id}">Detail</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  elements.toolEmpty.hidden = filteredTools.length > 0;
}

function renderToolOptions() {
  if (!elements.toolSelect) return;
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
  return `<span class="badge ${info.className}">${icon(info.icon, "icon icon-small")}${escapeHtml(info.label)}</span>`;
}

function loanActions(loan) {
  return `
    <div class="row-actions">
      ${isAdmin && !loan.returned ? `<button class="mini-button return" type="button" data-action="return" data-id="${loan.id}">${icon("check", "icon icon-small")} Tandai Kembali</button>` : ""}
      ${isAdmin ? `<button class="mini-button delete" type="button" data-action="delete" data-id="${loan.id}">Hapus</button>` : ""}
    </div>
  `;
}

function renderLoans() {
  if (!elements.loanTableBody || !elements.loanCards) return;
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
                <small>NIM ${escapeHtml(displayBorrowerId(loan))}</small>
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
                <small>NIM ${escapeHtml(displayBorrowerId(loan))}</small>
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

function miniItems(items, emptyText) {
  if (!items.length) return `<p class="mini-empty">${escapeHtml(emptyText)}</p>`;
  return items
    .map(
      (item) => `<div class="mini-item"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.meta)}</span></div>`,
    )
    .join("");
}

function loanTitle(loan) {
  const tool = getTool(loan.toolId);
  return `${tool ? tool.name : "Alat"} — ${loan.borrowerName}`;
}

function renderBento() {
  if (!elements.dueTodayList) return;
  const today = toInputDate(new Date());
  const dueToday = loans.filter((loan) => !loan.returned && loan.returnDate === today);
  const overdue = loans.filter((loan) => loanStatus(loan) === "terlambat");
  const recent = [...loans].sort((a, b) => b.borrowDate.localeCompare(a.borrowDate)).slice(0, 4);
  const popular = tools
    .map((tool) => ({ tool, count: loans.filter((loan) => loan.toolId === tool.id).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  elements.dueTodayList.innerHTML = miniItems(
    dueToday.map((loan) => ({ title: loanTitle(loan), meta: "Kembali hari ini" })),
    "Tidak ada alat yang harus kembali hari ini.",
  );
  elements.overdueList.innerHTML = miniItems(
    overdue.map((loan) => ({
      title: loanTitle(loan),
      meta: `Terlambat ${Math.abs(daysUntil(loan.returnDate))} hari`,
    })),
    "Aman, tidak ada peminjaman terlambat.",
  );
  elements.recentActivityList.innerHTML = miniItems(
    recent.map((loan) => ({
      title: loanTitle(loan),
      meta: `${formatDate(loan.borrowDate)} · ${statusInfo(loan).label}`,
    })),
    "Belum ada aktivitas peminjaman.",
  );
  elements.popularList.innerHTML = miniItems(
    popular.map(({ tool, count }) => ({ title: tool.name, meta: `${count} kali dipinjam` })),
    "Belum ada data alat populer.",
  );
}

function renderWeekCalendar() {
  if (!elements.weekCalendar) return;
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  elements.weekCalendar.innerHTML = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const value = toInputDate(date);
    const borrowed = loans.filter((loan) => loan.borrowDate === value);
    const returning = loans.filter((loan) => !loan.returned && loan.returnDate === value);
    const events = [
      ...borrowed.map((loan) => ({ loan, type: "borrow", label: "Dipinjam" })),
      ...returning.map((loan) => ({ loan, type: "return", label: "Jadwal kembali" })),
    ];
    return `
      <article class="day-card ${offset === 0 ? "today" : ""}">
        <h3>${dayNames[date.getDay()]}</h3>
        <small>${formatDate(value)}${offset === 0 ? " · Hari ini" : ""}</small>
        ${events.length
          ? events.map(({ loan, type, label }) => `
              <div class="day-event ${type}">
                <strong>${escapeHtml(getTool(loan.toolId)?.name || "Alat")}</strong>
                <span>${label} · ${escapeHtml(loan.borrowerName)}</span>
              </div>`).join("")
          : '<p class="day-empty">Tidak ada jadwal.</p>'}
      </article>`;
  }).join("");
}

function buildNotifications() {
  const notes = [];
  loans
    .filter((loan) => !loan.returned)
    .forEach((loan) => {
      const remaining = daysUntil(loan.returnDate);
      if (remaining < 0) {
        notes.push({ title: `Terlambat ${Math.abs(remaining)} hari`, meta: loanTitle(loan), icon: "alert" });
      } else if (remaining <= 1) {
        notes.push({
          title: remaining === 0 ? "Kembali hari ini" : "Kembali besok (H-1)",
          meta: loanTitle(loan),
          icon: remaining === 0 ? "clock" : "alert",
        });
      }
    });
  tools
    .filter((tool) => availableStock(tool) === 0)
    .forEach((tool) => notes.push({ title: "Stok habis", meta: tool.name, icon: "x" }));
  return notes;
}

function renderNotifications() {
  const notes = buildNotifications();
  elements.notificationBadge.hidden = notes.length === 0;
  elements.notificationBadge.textContent = notes.length;
  elements.notificationList.innerHTML = notes.length
    ? notes.map((note) => `
        <div class="notification-item">
          <strong>${icon(note.icon || "bell", "icon icon-small")} ${escapeHtml(note.title)}</strong>
          <span>${escapeHtml(note.meta)}</span>
        </div>`).join("")
    : '<p class="mini-empty">Tidak ada notifikasi. Lab aman terkendali.</p>';
}

function openToolDetail(toolId) {
  const tool = getTool(toolId);
  if (!tool) return;
  const stock = availableStock(tool);
  const history = loans.filter((loan) => loan.toolId === tool.id).slice(0, 4);
  elements.toolDialogContent.innerHTML = `
    <div class="dialog-visual tool-visual ${tool.category.toLowerCase()}" aria-hidden="true">
      <svg viewBox="0 0 64 64">${toolIcons[tool.icon]}</svg>
    </div>
    <p class="eyebrow">${escapeHtml(tool.category)}</p>
    <h2 id="toolDialogTitle">${escapeHtml(tool.name)}</h2>
    <p class="muted">${escapeHtml(tool.description)}</p>
    <div class="spec-grid">
      <div><span>Spesifikasi</span><strong>${escapeHtml(toolSpecs[tool.id] || "-")}</strong></div>
      <div><span>Kondisi</span><strong>${escapeHtml(tool.condition)}</strong></div>
      <div><span>Stok tersedia</span><strong>${stock} / ${tool.total} unit</strong></div>
      <div><span>Sedang dipinjam</span><strong>${activeLoanCount(tool.id)} unit</strong></div>
    </div>
    <h3>Riwayat Alat Ini</h3>
    <div class="mini-list">${miniItems(
      history.map((loan) => ({
        title: loan.borrowerName,
        meta: `${formatDate(loan.borrowDate)} · ${statusInfo(loan).label}`,
      })),
      "Belum pernah dipinjam.",
    )}</div>
    <button class="button primary full" type="button" data-dialog-borrow="${tool.id}" ${stock ? "" : "disabled"}>
      ${stock ? "Pinjam Alat Ini" : "Stok Habis"}
    </button>`;
  elements.toolDialog.showModal();
}

function chooseToolForBorrow(toolId) {
  const tool = getTool(toolId);
  if (!tool || availableStock(tool) <= 0) return;
  if (isGuest) {
    try {
      sessionStorage.setItem("labku-selected-tool", tool.id);
    } catch {
      // Tetap lanjut ke login walaupun sessionStorage tidak tersedia.
    }
    window.location.href = "login.html?next=pinjam.html";
    return;
  }
  if (!elements.borrowForm) {
    try {
      sessionStorage.setItem("labku-selected-tool", tool.id);
    } catch {
      // Tetap lanjut ke halaman pinjam walaupun sessionStorage tidak tersedia.
    }
    window.location.href = "pinjam.html";
    return;
  }
  renderToolOptions();
  elements.toolSelect.value = tool.id;
  setFieldError("toolSelect", "");
  goToStep(1);
  showToast(`${tool.name} dipilih. Tinggal isi data mahasiswa.`);
  setTimeout(() => elements.borrowerName.focus({ preventScroll: true }), 450);
}

function applySelectedToolFromCatalog() {
  if (!elements.borrowForm || !elements.toolSelect) return;
  let selectedTool = "";
  try {
    selectedTool = sessionStorage.getItem("labku-selected-tool") || "";
    if (selectedTool) sessionStorage.removeItem("labku-selected-tool");
  } catch {
    selectedTool = "";
  }
  const tool = getTool(selectedTool);
  if (!tool || availableStock(tool) <= 0) return;
  renderToolOptions();
  elements.toolSelect.value = tool.id;
  updateSummary();
  showToast(`${tool.name} dipilih. Tinggal isi data mahasiswa.`);
}

function renderCommandResults(keyword = "") {
  const menus = [
    { title: "Dashboard", meta: "Menu", target: "index.html" },
    { title: "Kalender Peminjaman", meta: "Menu", target: "kalender.html" },
    { title: "Katalog Alat", meta: "Menu", target: "alat.html" },
    {
      title: "Ajukan Peminjaman",
      meta: isGuest ? "Login dulu" : "Menu",
      target: isGuest ? "login.html?next=pinjam.html" : "pinjam.html",
    },
    { title: "Riwayat Peminjaman", meta: "Menu", target: "riwayat.html" },
  ];
  const toolItems = tools.map((tool) => ({
    title: tool.name,
    meta: `${tool.category} · sisa ${availableStock(tool)}`,
    toolId: tool.id,
  }));
  const query = keyword.trim().toLowerCase();
  const results = [...menus, ...toolItems].filter((item) =>
    `${item.title} ${item.meta}`.toLowerCase().includes(query),
  );
  elements.commandResults.innerHTML = results.length
    ? results.map((item) => `
        <button type="button" ${item.target ? `data-command-target="${item.target}"` : `data-command-tool="${item.toolId}"`}>
          ${escapeHtml(item.title)}<span>${escapeHtml(item.meta)}</span>
        </button>`).join("")
    : '<p class="mini-empty">Tidak ada hasil yang cocok.</p>';
}

function openCommandPalette() {
  renderCommandResults();
  elements.commandDialog.showModal();
  elements.commandInput.value = "";
  setTimeout(() => elements.commandInput.focus(), 30);
}

function exportLoansCsv() {
  const rows = [
    ["Nama Mahasiswa", "NIM", "Alat", "Keperluan", "Tanggal Pinjam", "Tanggal Kembali", "Status"],
    ...loans.map((loan) => [
      loan.borrowerName,
      loan.borrowerId,
      getTool(loan.toolId)?.name || "Alat tidak ditemukan",
      loan.purpose,
      loan.borrowDate,
      loan.returnDate,
      statusInfo(loan).label,
    ]),
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "laporan-peminjaman-labku.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Laporan CSV berhasil diunduh.");
}

function render() {
  renderFilterChips();
  renderDashboard();
  renderBento();
  renderWeekCalendar();
  renderNotifications();
  renderTools();
  renderToolOptions();
  renderLoans();
  updateSummary();
}

function setDefaultDates() {
  if (!elements.borrowDate || !elements.returnDate) return;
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
  if (!elements.borrowSummary || !elements.toolSelect) return;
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
  if (!elements.borrowForm) return;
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
  elements.themeIcon.innerHTML = icon(isDark ? "sun" : "moon");
  elements.themeLabel.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Tema tetap diterapkan walaupun localStorage tidak tersedia.
  }
}

on(elements.themeToggle, "click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});

on(elements.heroSearchForm, "submit", (event) => {
  event.preventDefault();
  const keyword = elements.heroSearchInput.value.trim();
  window.location.href = keyword
    ? `alat.html?q=${encodeURIComponent(keyword)}`
    : "alat.html";
});

on(elements.searchInput, "input", () => {
  renderTools();
});

on(elements.categoryChips, "click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderFilterChips();
  renderTools();
});

on(elements.availabilityChips, "click", (event) => {
  const button = event.target.closest("button[data-availability]");
  if (!button) return;
  selectedAvailability = button.dataset.availability;
  renderFilterChips();
  renderTools();
});

on(elements.loanChips, "click", (event) => {
  const button = event.target.closest("button[data-loan-status]");
  if (!button) return;
  selectedLoanStatus = button.dataset.loanStatus;
  renderFilterChips();
  renderLoans();
});

on(elements.toolGrid, "click", (event) => {
  const detailButton = event.target.closest("button[data-detail-tool]");
  if (detailButton) {
    openToolDetail(detailButton.dataset.detailTool);
    return;
  }
  const button = event.target.closest("button[data-borrow-tool]");
  if (!button || button.disabled) return;
  chooseToolForBorrow(button.dataset.borrowTool);
});

on(elements.toolDialogClose, "click", () => elements.toolDialog.close());
on(elements.toolDialog, "click", (event) => {
  const button = event.target.closest("button[data-dialog-borrow]");
  if (!button || button.disabled) return;
  elements.toolDialog.close();
  chooseToolForBorrow(button.dataset.dialogBorrow);
});

on(elements.notificationButton, "click", () => {
  const willOpen = elements.notificationPanel.hidden;
  elements.notificationPanel.hidden = !willOpen;
  elements.notificationButton.setAttribute("aria-expanded", String(willOpen));
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".notification-wrap")) {
    elements.notificationPanel.hidden = true;
    elements.notificationButton.setAttribute("aria-expanded", "false");
  }
});

on(elements.commandButton, "click", openCommandPalette);
on(elements.sidebarCommandButton, "click", openCommandPalette);
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openCommandPalette();
  }
});
on(elements.commandInput, "input", () => {
  renderCommandResults(elements.commandInput.value);
});
on(elements.commandResults, "click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  elements.commandDialog.close();
  if (button.dataset.commandTarget) {
    window.location.href = button.dataset.commandTarget;
  } else if (button.dataset.commandTool) {
    openToolDetail(button.dataset.commandTool);
  }
});
on(elements.exportCsvButton, "click", exportLoansCsv);

on(elements.nextStepButton, "click", () => {
  if (!validateStep(currentStep)) return;
  goToStep(currentStep + 1);
});

on(elements.prevStepButton, "click", () => {
  goToStep(currentStep - 1);
});

on(elements.borrowForm, "input", updateSummary);
on(elements.borrowForm, "change", updateSummary);

on(elements.borrowForm, "submit", async (event) => {
  event.preventDefault();

  for (const step of [1, 2, 3]) {
    if (!validateStep(step)) {
      goToStep(step);
      return;
    }
  }

  const tool = getTool(elements.toolSelect.value);
  const newLoan = {
    id: crypto.randomUUID(),
    borrowerName: elements.borrowerName.value.trim(),
    borrowerId: elements.borrowerId.value.trim(),
    toolId: tool.id,
    borrowDate: elements.borrowDate.value,
    returnDate: elements.returnDate.value,
    purpose: elements.purpose.value.trim(),
    returned: false,
  };

  try {
    const savedLoan = apiMode
      ? await apiRequest("?resource=loans", {
          method: "POST",
          body: JSON.stringify(newLoan),
        })
      : newLoan;
    loans.unshift(savedLoan);
  } catch (error) {
    showToast(error.message || "Peminjaman gagal disimpan ke database.");
    return;
  }

  saveLoans();
  elements.borrowForm.reset();
  clearFieldErrors();
  setDefaultDates();
  goToStep(1);
  render();
  showToast(`Peminjaman ${tool.name} berhasil disimpan.`);
  window.location.href = "riwayat.html";
});

async function handleLoanAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const loanIndex = loans.findIndex((item) => item.id === button.dataset.id);
  if (loanIndex < 0) return;
  const loan = loans[loanIndex];

  try {
    if (button.dataset.action === "return") {
      if (apiMode) {
        const updated = await apiRequest(`?resource=loans&id=${encodeURIComponent(loan.id)}`, {
          method: "PATCH",
          body: JSON.stringify({ action: "return" }),
        });
        loans[loanIndex] = updated;
      } else {
        loan.returned = true;
      }
      deletedLoan = null;
      showToast("Alat berhasil ditandai sudah kembali.");
    }

    if (button.dataset.action === "delete") {
      if (apiMode) {
        await apiRequest(`?resource=loans&id=${encodeURIComponent(loan.id)}`, {
          method: "DELETE",
        });
      }
      deletedLoan = { loan, index: loanIndex };
      loans.splice(loanIndex, 1);
      showToast("Data peminjaman dihapus.", true);
    }
  } catch (error) {
    showToast(error.message || "Perubahan gagal disimpan ke database.");
    return;
  }

  saveLoans();
  render();
}

on(elements.loanTableBody, "click", handleLoanAction);
on(elements.loanCards, "click", handleLoanAction);

on(elements.toastUndoButton, "click", async () => {
  if (!deletedLoan) return;
  const restored = deletedLoan.loan;
  if (apiMode) {
    try {
      const recreated = await apiRequest("?resource=loans", {
        method: "POST",
        body: JSON.stringify(restored),
      });
      if (restored.returned) {
        const returnedAgain = await apiRequest(
          `?resource=loans&id=${encodeURIComponent(recreated.id)}`,
          { method: "PATCH", body: JSON.stringify({ action: "return" }) },
        );
        loans.splice(Math.min(deletedLoan.index, loans.length), 0, returnedAgain);
      } else {
        loans.splice(Math.min(deletedLoan.index, loans.length), 0, recreated);
      }
    } catch (error) {
      showToast(error.message || "Data gagal dikembalikan ke database.");
      return;
    }
  } else {
    loans.splice(Math.min(deletedLoan.index, loans.length), 0, restored);
  }
  deletedLoan = null;
  saveLoans();
  render();
  showToast("Penghapusan dibatalkan. Data kembali lagi.");
});

on(elements.resetButton, "click", () => {
  if (apiMode) {
    showToast("Reset demo dimatikan saat terhubung ke MySQL.");
    return;
  }
  loans = createSeedLoans();
  deletedLoan = null;
  saveLoans();
  render();
  showToast("Data demo berhasil direset.");
});

function renderAdmin() {
  const tableBody = document.querySelector("#adminToolTableBody");
  if (!tableBody) return;
  if (!isAdmin) {
    // Tamu sudah diarahkan ke login di awal script; mahasiswa yang
    // sudah login tapi bukan admin dikembalikan ke halaman utama.
    if (sessionUser) window.location.replace("index.html");
    return;
  }
  document.querySelector("#adminStatTools").textContent = tools.length;
  document.querySelector("#adminStatUnits").textContent = tools.reduce((sum, t) => sum + t.total, 0);
  document.querySelector("#adminStatActive").textContent = loans.filter((l) => !l.returned).length;
  document.querySelector("#adminStatOverdue").textContent = loans.filter((l) => loanStatus(l) === "terlambat").length;
  tableBody.innerHTML = tools.map((tool) => `
    <tr>
      <td><strong>${escapeHtml(tool.name)}</strong><br><small>${escapeHtml(tool.description || "")}</small></td>
      <td>${escapeHtml(tool.category)}</td>
      <td>${availableStock(tool)} / ${tool.total}</td>
      <td>${escapeHtml(tool.condition)}</td>
      <td>
        <button class="mini-button" type="button" data-admin-edit="${tool.id}">Edit</button>
        <button class="mini-button delete" type="button" data-admin-delete="${tool.id}">Hapus</button>
      </td>
    </tr>`).join("");
}

function setupUserChrome() {
  if (isGuest) {
    document.querySelectorAll('a[href="pinjam.html"]').forEach((link) => {
      link.href = "login.html?next=pinjam.html";
    });
    if (elements.resetButton) elements.resetButton.hidden = true;
    if (elements.exportCsvButton) elements.exportCsvButton.hidden = true;
  }
  document.querySelectorAll(".side-nav a, .bottom-nav a").forEach((link) => {
    const isCurrent = link.getAttribute("href") === currentPage;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const nav = document.querySelector(".side-nav");
  if (nav && isAdmin && !nav.querySelector('a[href="admin.html"]')) {
    const link = document.createElement("a");
    link.href = "admin.html";
    if (window.location.pathname.endsWith("admin.html")) {
      link.className = "active";
      link.setAttribute("aria-current", "page");
    }
    link.innerHTML = `${icon("dashboard")} Panel Admin`;
    nav.appendChild(link);
  }
  const bottomNav = document.querySelector(".bottom-nav");
  if (bottomNav && isAdmin && !bottomNav.querySelector('a[href="admin.html"]')) {
    const link = document.createElement("a");
    link.href = "admin.html";
    if (window.location.pathname.endsWith("admin.html")) {
      link.className = "active";
      link.setAttribute("aria-current", "page");
    }
    link.innerHTML = `${icon("dashboard")}Admin`;
    bottomNav.appendChild(link);
    bottomNav.classList.add("has-admin");
  }
  const topbarActions = document.querySelector(".topbar-actions");
  const searchButton = document.querySelector("#commandButton");
  if (topbarActions && isGuest && !document.querySelector(".guest-login-button")) {
    const loginButton = document.createElement("a");
    loginButton.className = "guest-login-button";
    loginButton.href = `login.html?next=${encodeURIComponent(currentPage)}`;
    loginButton.textContent = "Masuk";
    if (searchButton?.parentElement === topbarActions) {
      searchButton.after(loginButton);
    } else {
      topbarActions.prepend(loginButton);
    }
  } else if (topbarActions && sessionUser && !document.querySelector(".user-chip")) {
    const displayName = sessionUser.name;
    const initials = displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    const accountDetail = [
      isAdmin ? "Admin" : "Mahasiswa",
      sessionUser.nim || (sessionUser.username ? `@${sessionUser.username}` : ""),
    ].filter(Boolean).join(" · ");
    const chip = document.createElement("section");
    chip.className = "user-chip";
    chip.setAttribute("aria-label", `Akun aktif: ${displayName}, ${accountDetail}`);
    chip.innerHTML = `
      <span class="user-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
      <span class="user-meta">
        <small class="user-eyebrow">Akun aktif</small>
        <strong>${escapeHtml(displayName)}</strong>
        <small>${escapeHtml(accountDetail)}</small>
      </span>
      <button class="mini-button logout-button" type="button" id="logoutButton">Keluar</button>`;
    if (searchButton?.parentElement === topbarActions) {
      searchButton.after(chip);
    } else {
      topbarActions.prepend(chip);
    }
    chip.querySelector("#logoutButton")?.addEventListener("click", async () => {
      try {
        await apiRequest("?resource=auth", {
          method: "POST",
          body: JSON.stringify({ action: "logout" }),
        });
      } catch {
        // Mode demo: cukup hapus sesi lokal.
      }
      sessionStorage.removeItem(SESSION_KEY);
      window.location.replace("index.html");
    });
  }
  if (elements.borrowerName && sessionUser && !isAdmin) {
    elements.borrowerName.value = sessionUser.name;
    if (sessionUser.nim) elements.borrowerId.value = sessionUser.nim;
  }
}

on(document.querySelector("#adminToolForm"), "submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = {
    id: form.elements.toolId.value.trim(),
    name: form.elements.toolName.value.trim(),
    category: form.elements.toolCategory.value,
    total: Number(form.elements.toolTotal.value),
    condition: form.elements.toolCondition.value,
    icon: form.elements.toolIcon.value,
    description: form.elements.toolDescription.value.trim(),
    specs: form.elements.toolSpecs.value.trim(),
  };
  try {
    if (apiMode) {
      const saved = await apiRequest("?resource=tools", {
        method: "POST",
        body: JSON.stringify(data),
      });
      const existing = tools.findIndex((t) => t.id === saved.id);
      if (existing >= 0) tools[existing] = saved; else tools.push(saved);
      if (saved.specs) toolSpecs[saved.id] = saved.specs;
    } else {
      if (!data.id) {
        data.id = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
          + "-" + Math.random().toString(36).slice(2, 8);
      }
      const existing = tools.findIndex((t) => t.id === data.id);
      if (existing >= 0) tools[existing] = { ...tools[existing], ...data };
      else tools.push(data);
      if (data.specs) toolSpecs[data.id] = data.specs;
      saveToolsDemo();
    }
    form.reset();
    form.elements.toolId.value = "";
    document.querySelector("#adminFormTitle").textContent = "Tambah Alat";
    render();
    renderAdmin();
    showToast(`Alat ${data.name} berhasil disimpan.`);
  } catch (error) {
    showToast(error.message || "Gagal menyimpan alat.");
  }
});

on(document.querySelector("#adminToolTableBody"), "click", async (event) => {
  const editButton = event.target.closest("button[data-admin-edit]");
  const deleteButton = event.target.closest("button[data-admin-delete]");
  if (editButton) {
    const tool = getTool(editButton.dataset.adminEdit);
    if (!tool) return;
    const form = document.querySelector("#adminToolForm");
    form.elements.toolId.value = tool.id;
    form.elements.toolName.value = tool.name;
    form.elements.toolCategory.value = tool.category;
    form.elements.toolTotal.value = tool.total;
    form.elements.toolCondition.value = tool.condition;
    form.elements.toolIcon.value = tool.icon;
    form.elements.toolDescription.value = tool.description || "";
    form.elements.toolSpecs.value = toolSpecs[tool.id] || tool.specs || "";
    document.querySelector("#adminFormTitle").textContent = `Edit Alat: ${tool.name}`;
    form.scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (!deleteButton) return;
  const tool = getTool(deleteButton.dataset.adminDelete);
  if (!tool || !window.confirm(`Hapus alat ${tool.name}?`)) return;
  try {
    if (apiMode) {
      await apiRequest(`?resource=tools&id=${encodeURIComponent(tool.id)}`, { method: "DELETE" });
    }
    tools = tools.filter((t) => t.id !== tool.id);
    saveToolsDemo();
    render();
    renderAdmin();
    showToast(`Alat ${tool.name} dihapus.`);
  } catch (error) {
    showToast(error.message || "Gagal menghapus alat.");
  }
});

applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
setDefaultDates();
saveLoans();
const initialKeyword = new URLSearchParams(window.location.search).get("q");
if (initialKeyword && elements.searchInput) {
  elements.searchInput.value = initialKeyword;
}
setupUserChrome();
goToStep(1);
render();
renderAdmin();
applySelectedToolFromCatalog();
initializeDatabase().then(() => { applySelectedToolFromCatalog(); renderAdmin(); });
