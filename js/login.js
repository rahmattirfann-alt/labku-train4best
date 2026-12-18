// LabKu — landing page + login (user & admin).
// Di hosting PHP, login diverifikasi lewat api.php. Di GitHub Pages
// (tanpa PHP), akun awal dan akun hasil daftar dicek lokal di browser.

const SESSION_KEY = "labku-session-v1";
const LOCAL_USERS = [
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
  const username = document.querySelector("#username").value.trim().toLowerCase();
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
    // API PHP tidak tersedia (misalnya GitHub Pages): coba akun lokal.
    let registered = [];
    try {
      registered = JSON.parse(localStorage.getItem("labku-users-v1") || "[]");
    } catch {
      registered = [];
    }
    const localAccount = [...LOCAL_USERS, ...registered].find(
      (account) => account.username.toLowerCase() === username && account.password === password,
    );
    if (localAccount) {
      const { password: _ignored, ...profile } = localAccount;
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
