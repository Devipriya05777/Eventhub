const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
if (loginForm)
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(loginForm);
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form)),
      });
      localStorage.setItem("eventhub_token", data.token);
      localStorage.setItem("eventhub_user", JSON.stringify(data.user));
      if (data.user.role === "admin") {
        location.href = "admin-dashboard.html";
      } else {
        location.href = "my-bookings.html";
      }
    } catch (err) {
      showMessage(err.message);
    }
  });
if (registerForm)
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(registerForm);
    try {
      const data = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(form)),
      });
      localStorage.setItem("eventhub_token", data.token);
      localStorage.setItem("eventhub_user", JSON.stringify(data.user));
      if (data.user.role === "admin") {
        location.href = "admin-dashboard.html";
      } else {
        location.href = "my-bookings.html";
      }
    } catch (err) {
      showMessage(err.message);
    }
  });
