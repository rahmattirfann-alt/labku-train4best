// LabKu — Sistem Peminjaman Alat Lab Kampus
// Data disimpan di localStorage browser, jadi projek ini bisa berjalan
// tanpa server dan bisa dipublikasikan lewat GitHub Pages.

const STORAGE_KEY = "labku-loans-v1";

const tools = [
  { id: "laptop", name: "Laptop ASUS Vivobook", category: "Komputer", total: 10, condition: "Baik", description: "Untuk praktikum pemrograman dan presentasi." },
  { id: "proyektor", name: "Proyektor Epson", category: "Multimedia", total: 4, condition: "Baik", description: "Untuk presentasi kelas dan seminar." },
  { id: "router", name: "Router MikroTik", category: "Jaringan", total: 8, condition: "Baik", description: "Untuk praktikum konfigurasi jaringan." },
  { id: "switch", name: "Switch 24 Port", category: "Jaringan", total: 6, condition: "Baik", description: "Untuk membangun topologi LAN." },
  { id: "lan-tester", name: "LAN Tester", category: "Jaringan", total: 12, condition: "Baik", description: "Untuk mengecek kabel UTP dan konektor RJ45." },
  { id: "multimeter", name: "Multimeter Digital", category: "Elektronik", total: 9, condition: "Baik", description: "Untuk mengukur tegangan, arus, dan resistansi." },
  { id: "arduino", name: "Arduino Uno", category: "Elektronik", total: 15, condition: "Baik", description: "Untuk praktikum mikrokontroler dan IoT." },
  { id: "kamera", name: "Kamera DSLR Canon", category: "Multimedia", total: 3, condition: "Baik", description: "Untuk dokumentasi acara kampus." },
];

const elements = {
  heroAvailable: document.querySelector("#heroAvailable"),
  heroProgress: document.querySelector("#heroProgress"),
  heroSummary: document.querySelector("#heroSummary"),
  statTotal: document.querySelector("#statTotal"),
  statAvailable: document.querySelector("#statAvailable"),
  statBorrowed: document.querySelector("#statBorrowed"),
  statOverdue: document.querySelector("#statOverdue"),
  searchInput: document.querySelector("#searchInput"),
  categoryFilter: document.querySelector("#categoryFilter"),
  availabilityFilter: document.querySelector("#availabilityFilter"),
  toolGrid: document.querySelector("#toolGrid"),
  toolEmpty: document.querySelector("#toolEmpty"),
  borrowForm: document.querySelector("#borrowForm"),
  borrowerName: document.querySelector("#borrowerName"),
  borrowerId: document.querySelector("#borrowerId"),
  toolSelect: document.querySelector("#toolSelect"),
  borrowDate: document.querySelector("#borrowDate"),
  returnDate: document.querySelector("#returnDate"),
  purpose: document.querySelector("#purpose"),
  formError: document.querySelector("#formError"),
  loanFilter: document.querySelector("#loanFilter"),
  loanTableBody: document.querySelector("#loanTableBody"),
  loanEmpty: document.querySelector("#loanEmpty"),
  resetButton: document.querySelector("#resetButton"),
  toast: document.querySelector("#toast"),
};

let loans = loadLoans();
let toastTimer;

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

function createSeedLoans() {
  return [
    {
      id: crypto.randomUUID(),
      borrowerName: "Rahmat Irfan",
      borrowerId: "422510175",
      toolId: "router",
      borrowDate: dateWithOffset(-1),
      returnDate: dateWithOffset(2),
      purpose: "Praktikum konfigurasi router",
      returned: false,
    },
    {
      id: crypto.randomUUID(),
      borrowerName: "Sinta Maharani",
      borrowerId: "422510188",
      toolId: "kamera",
      borrowDate: dateWithOffset(-5),
      returnDate: dateWithOffset(-1),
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
  return loan.returnDate < toInputDate(new Date()) ? "terlambat" : "dipinjam";
}

function formatDate(value) {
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

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    elements.toast.hidden = true;
  }, 3200);
}

function renderDashboard() {
  const total = tools.reduce((sum, tool) => sum + tool.total, 0);
  const available = tools.reduce((sum, tool) => sum + availableStock(tool), 0);
  const borrowed = loans.filter((loan) => !loan.returned).length;
  const overdue = loans.filter((loan) => loanStatus(loan) === "terlambat").length;

  elements.statTotal.textContent = total;
  elements.statAvailable.textContent = available;
  elements.statBorrowed.textContent = borrowed;
  elements.statOverdue.textContent = overdue;
  elements.heroAvailable.textContent = available;
  elements.heroProgress.style.width = total ? `${(available / total) * 100}%` : "0%";
  elements.heroSummary.textContent = `${available} dari ${total} unit tersedia, ${overdue} peminjaman terlambat.`;
}

function renderTools() {
  const keyword = elements.searchInput.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  const availability = elements.availabilityFilter.value;

  const filteredTools = tools.filter((tool) => {
    const stock = availableStock(tool);
    const matchesKeyword = tool.name.toLowerCase().includes(keyword);
    const matchesCategory = category === "semua" || tool.category === category;
    const matchesAvailability =
      availability === "semua" ||
      (availability === "tersedia" && stock > 0) ||
      (availability === "habis" && stock === 0);
    return matchesKeyword && matchesCategory && matchesAvailability;
  });

  elements.toolGrid.innerHTML = filteredTools
    .map((tool) => {
      const stock = availableStock(tool);
      const badgeClass = stock > 0 ? "available" : "unavailable";
      const badgeText = stock > 0 ? "Tersedia" : "Habis Dipinjam";
      return `
        <article class="tool-card">
          <div class="tool-meta">
            <span class="badge category">${escapeHtml(tool.category)}</span>
            <span class="badge ${badgeClass}">${badgeText}</span>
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

function statusBadge(status) {
  const labels = {
    dipinjam: "Sedang Dipinjam",
    terlambat: "Terlambat",
    kembali: "Sudah Kembali",
  };
  const classes = {
    dipinjam: "borrowed",
    terlambat: "overdue",
    kembali: "returned",
  };
  return `<span class="badge ${classes[status]}">${labels[status]}</span>`;
}

function renderLoans() {
  const filter = elements.loanFilter.value;
  const filteredLoans = loans
    .filter((loan) => filter === "semua" || loanStatus(loan) === filter)
    .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate));

  elements.loanTableBody.innerHTML = filteredLoans
    .map((loan) => {
      const tool = getTool(loan.toolId);
      const status = loanStatus(loan);
      return `
        <tr>
          <td>
            <strong>${escapeHtml(loan.borrowerName)}</strong>
            <small>NIM ${escapeHtml(loan.borrowerId)}</small>
          </td>
          <td>
            <strong>${escapeHtml(tool ? tool.name : "Alat tidak ditemukan")}</strong>
            <small>${escapeHtml(loan.purpose)}</small>
          </td>
          <td>${formatDate(loan.borrowDate)}</td>
          <td>${formatDate(loan.returnDate)}</td>
          <td>${statusBadge(status)}</td>
          <td>
            <div class="row-actions">
              ${loan.returned ? "" : `<button class="mini-button return" type="button" data-action="return" data-id="${loan.id}">Tandai Kembali</button>`}
              <button class="mini-button delete" type="button" data-action="delete" data-id="${loan.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  elements.loanEmpty.hidden = filteredLoans.length > 0;
}

function render() {
  renderDashboard();
  renderTools();
  renderToolOptions();
  renderLoans();
}

function setDefaultDates() {
  elements.borrowDate.value = dateWithOffset(0);
  elements.returnDate.value = dateWithOffset(3);
}

function showFormError(message) {
  elements.formError.textContent = message;
  elements.formError.hidden = !message;
}

elements.borrowForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const borrowerName = elements.borrowerName.value.trim();
  const borrowerId = elements.borrowerId.value.trim();
  const toolId = elements.toolSelect.value;
  const borrowDate = elements.borrowDate.value;
  const returnDate = elements.returnDate.value;
  const purpose = elements.purpose.value.trim();
  const tool = getTool(toolId);

  if (borrowerName.length < 3) {
    showFormError("Nama mahasiswa minimal 3 karakter.");
    return;
  }

  if (!/^\d{6,15}$/.test(borrowerId)) {
    showFormError("NIM harus berupa angka dengan panjang 6 sampai 15 digit.");
    return;
  }

  if (!tool || availableStock(tool) <= 0) {
    showFormError("Alat yang dipilih sudah tidak tersedia.");
    return;
  }

  if (!borrowDate || !returnDate || returnDate < borrowDate) {
    showFormError("Tanggal kembali tidak boleh sebelum tanggal pinjam.");
    return;
  }

  if (purpose.length < 5) {
    showFormError("Keperluan peminjaman minimal 5 karakter.");
    return;
  }

  loans.unshift({
    id: crypto.randomUUID(),
    borrowerName,
    borrowerId,
    toolId,
    borrowDate,
    returnDate,
    purpose,
    returned: false,
  });

  saveLoans();
  elements.borrowForm.reset();
  setDefaultDates();
  showFormError("");
  render();
  showToast(`Peminjaman ${tool.name} berhasil disimpan.`);
  document.querySelector("#riwayat").scrollIntoView({ behavior: "smooth" });
});

elements.loanTableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const loan = loans.find((item) => item.id === button.dataset.id);
  if (!loan) return;

  if (button.dataset.action === "return") {
    loan.returned = true;
    showToast("Alat berhasil ditandai sudah kembali.");
  }

  if (button.dataset.action === "delete") {
    loans = loans.filter((item) => item.id !== loan.id);
    showToast("Data peminjaman berhasil dihapus.");
  }

  saveLoans();
  render();
});

elements.resetButton.addEventListener("click", () => {
  loans = createSeedLoans();
  saveLoans();
  render();
  showToast("Data demo berhasil direset.");
});

[elements.searchInput, elements.categoryFilter, elements.availabilityFilter].forEach((element) => {
  element.addEventListener("input", renderTools);
  element.addEventListener("change", renderTools);
});

elements.loanFilter.addEventListener("change", renderLoans);

setDefaultDates();
saveLoans();
render();
