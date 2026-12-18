// LabKu — pendaftaran akun mahasiswa.
// Di hosting PHP, akun disimpan lewat api.php dan password di-hash di
// server. Di GitHub Pages, akun disimpan lokal di browser.

const SESSION_KEY = "labku-session-v1";
const USERS_KEY = "labku-users-v1";
const RESERVED_USERNAMES = ["admin", "rahmat"];
const allowedNextPages = new Set([
  "index.html",
  "kalender.html",
  "alat.html",
  "pinjam.html",
  "riwayat.html",
]);
const requestedNext = new URLSearchParams(window.location.search).get("next");
const nextPage = allowedNextPages.has(requestedNext) ? requestedNext : "index.html";
if (requestedNext === nextPage) {
  document.querySelector("#loginLink").href =
    `login.html?next=${encodeURIComponent(nextPage)}`;
}

async function registerViaApi(data) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch("api.php?resource=auth", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", ...data }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      const error = new Error(payload?.message || "API tidak tersedia.");
      error.status = response.status;
      throw error;
    }
    return payload.data;
  } finally {
    clearTimeout(timeout);
  }
}

function registerDemo(data) {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    users = [];
  }
  if (
    RESERVED_USERNAMES.includes(data.username.toLowerCase()) ||
    users.some((user) => user.username.toLowerCase() === data.username || user.nim === data.nim)
  ) {
    throw new Error("Username atau NIM sudah terdaftar. Silakan login.");
  }
  const account = { ...data, role: "user" };
  users.push(account);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const { password: _ignored, ...profile } = account;
  return profile;
}

document.querySelector("#registerForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = {
    name: document.querySelector("#regName").value.trim(),
    nim: document.querySelector("#regNim").value.trim(),
    username: document.querySelector("#regUsername").value.trim().toLowerCase(),
    password: document.querySelector("#regPassword").value,
  };
  const confirm = document.querySelector("#regPasswordConfirm").value;
  const errorBox = document.querySelector("#registerError");
  const submitButton = document.querySelector("#registerSubmit");

  function fail(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    submitButton.disabled = false;
    submitButton.textContent = "Daftar & Masuk";
  }

  errorBox.hidden = true;
  if (data.name.length < 3) return fail("Nama lengkap minimal 3 karakter.");
  if (!/^\d{6,15}$/.test(data.nim)) return fail("NIM harus berupa angka 6 sampai 15 digit.");
  if (!/^[a-zA-Z0-9_]{3,50}$/.test(data.username)) {
    return fail("Username harus 3-50 karakter huruf, angka, atau underscore.");
  }
  if (data.password.length < 6) return fail("Password minimal 6 karakter.");
  if (data.password !== confirm) return fail("Password dan ulangannya tidak sama.");

  submitButton.disabled = true;
  submitButton.textContent = "Mendaftarkan...";

  let user = null;
  try {
    user = await registerViaApi(data);
  } catch (error) {
    // Error validasi/duplikat dari server ditampilkan apa adanya.
    // Kalau API PHP tidak tersedia (GitHub Pages), daftar lokal.
    if (error.status === 409 || error.status === 422) {
      return fail(error.message);
    }
    try {
      user = registerDemo(data);
    } catch (demoError) {
      return fail(demoError.message);
    }
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.location.replace(nextPage);
});
