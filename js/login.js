// LabKu — landing page + login (user & admin).
// Di hosting PHP, login diverifikasi ke tabel users MySQL lewat api.php.
// Di GitHub Pages (tanpa PHP), dipakai akun demo lokal agar tetap bisa
// dipresentasikan: admin/admin123 dan rahmat/user123.

const SESSION_KEY = "labku-session-v1";
const DEMO_USERS = [
  { username: "admin", password: "admin123", name: "Admin Lab", nim: null, role: "admin" },
  { username: "rahmat", password: "user123", name: "Rahmat Irfan", nim: "422510175", role: "user" },
];

let selectedRole = "user";

function setRole(role) {
  selectedRole = role;
  document.querySelectorAll("[data-role-tab]").forEach((tab) => {
    const active = tab.dataset.roleTab === role;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.querySelector("#loginHint").textContent = role === "admin"
    ? "Masuk sebagai admin untuk mengelola alat dan peminjaman."
    : "Masuk sebagai mahasiswa untuk meminjam alat lab.";
}

document.querySelectorAll("[data-role-tab]").forEach((tab) => {
  tab.addEventListener("click", () => setRole(tab.dataset.roleTab));
});

document.querySelectorAll("[data-fill-account]").forEach((button) => {
  button.addEventListener("click", () => {
    const account = DEMO_USERS.find((user) => user.role === button.dataset.fillAccount);
    if (!account) return;
    setRole(account.role);
    document.querySelector("#username").value = account.username;
    document.querySelector("#password").value = account.password;
    document.querySelector("#loginError").hidden = true;
  });
});

async function loginViaApi(username, password) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch("api.php?resource=auth", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", username, password }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      throw new Error(payload?.message || "API tidak tersedia.");
    }
    return payload.data;
  } finally {
    clearTimeout(timeout);
  }
}

document.querySelector("#loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.querySelector("#username").value.trim();
  const password = document.querySelector("#password").value;
  const errorBox = document.querySelector("#loginError");
  const submitButton = document.querySelector("#loginSubmit");
  errorBox.hidden = true;
  submitButton.disabled = true;
  submitButton.textContent = "Memproses...";

  let user = null;
  try {
    user = await loginViaApi(username, password);
  } catch (error) {
    // API PHP tidak tersedia (misalnya GitHub Pages): coba akun demo lokal.
    const demo = DEMO_USERS.find(
      (account) => account.username === username && account.password === password,
    );
    if (demo) {
      const { password: _ignored, ...profile } = demo;
      user = profile;
    } else if (/salah/i.test(error.message || "")) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    }
  }

  if (!user) {
    if (errorBox.hidden) {
      errorBox.textContent = "Username atau password salah.";
      errorBox.hidden = false;
    }
    submitButton.disabled = false;
    submitButton.textContent = "Masuk ke LabKu";
    return;
  }

  if (user.role !== selectedRole) {
    errorBox.textContent = user.role === "admin"
      ? "Akun ini adalah admin. Pilih tab Admin dulu ya."
      : "Akun ini adalah mahasiswa. Pilih tab Mahasiswa dulu ya.";
    errorBox.hidden = false;
    submitButton.disabled = false;
    submitButton.textContent = "Masuk ke LabKu";
    return;
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.location.replace(user.role === "admin" ? "admin.html" : "index.html");
});

setRole("user");
