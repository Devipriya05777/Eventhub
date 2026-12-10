const API = "https://eventhub-backend-4iow.onrender.com/api";
const token = () => localStorage.getItem("eventhub_token");
const currentUser = () =>
  JSON.parse(localStorage.getItem("eventhub_user") || "null");
async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
function showMessage(text, id = "message") {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char];
  });
}
function requireLogin() {
  if (!token()) {
    location.href = "login.html";
    return false;
  }
  return true;
}
document.addEventListener("DOMContentLoaded", () => {
  const user = currentUser();
  const authLink = document.getElementById("authLink");
  const logoutBtn = document.getElementById("logoutBtn");
  if (user && authLink) {
    authLink.textContent = user.name;
    authLink.href =
      user.role === "admin" ? "admin-dashboard.html" : "my-bookings.html";
  }
  if (user && logoutBtn) logoutBtn.classList.remove("hidden");
  if (logoutBtn)
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("eventhub_token");
      localStorage.removeItem("eventhub_user");
      location.href = "index.html";
    });
});
