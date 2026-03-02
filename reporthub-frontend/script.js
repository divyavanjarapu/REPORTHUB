// ==========================
// FRONTEND + BACKEND VERSION
// ==========================

const API_BASE = "http://localhost:5000/api/auth"; // backend URL

// ✅ REGISTER USER
document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");

  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const password = document.getElementById("password").value;
      const role = document.getElementById("role").value;

      try {
        const res = await fetch(`${API_BASE}/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });

        const data = await res.json();
        if (res.ok) {
          alert("✅ Account created successfully!");
          window.location.href = "login.html";
        } else {
          alert("❌ " + (data.error || "Registration failed"));
        }
      } catch (err) {
        console.error("Register Error:", err);
        alert("Server error during registration.");
      }
    });
  }

  // ✅ LOGIN USER
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const password = document.getElementById("loginPassword").value;
      const role = document.getElementById("loginRole").value;

      try {
        const res = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (res.ok && data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          alert("✅ Login successful!");

          if (data.user.role === "Admin") {
            window.location.href = "admin-dashboard.html";
          } else {
            window.location.href = "reports.html";
          }
        } else {
          alert("❌ " + (data.error || "Invalid credentials"));
        }
      } catch (err) {
        console.error("Login Error:", err);
        alert("Server error during login.");
      }
    });
  }

  // ✅ Logout
  if (document.getElementById("logoutBtn")) {
    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  }
});
