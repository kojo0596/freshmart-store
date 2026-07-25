const Auth = {
  getUser() {
    try {
      return JSON.parse(localStorage.getItem("fm_user")) || null;
    } catch {
      return null;
    }
  },
  setSession(user) {
    localStorage.setItem("fm_user", JSON.stringify(user));
    if (user.token) localStorage.setItem("fm_token", user.token);
  },
  logout() {
    localStorage.removeItem("fm_user");
    localStorage.removeItem("fm_token");
    window.location.href = "index.html";
  },
  isLoggedIn() {
    return !!localStorage.getItem("fm_token");
  },
  isAdmin() {
    const u = this.getUser();
    return u && u.role === "admin";
  },
  requireLogin(redirectTo = "login.html") {
    if (!this.isLoggedIn()) {
      window.location.href = redirectTo + "?next=" + encodeURIComponent(window.location.pathname);
      return false;
    }
    return true;
  },
  requireAdmin() {
    if (!this.isLoggedIn() || !this.isAdmin()) {
      window.location.href = "admin-login.html";
      return false;
    }
    return true;
  },
};
