function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function initHeader() {
  updateCartBadge();

  const toggle = document.querySelector(".nav-mobile-toggle");
  const actions = document.querySelector(".nav-actions");
  if (toggle && actions) {
    toggle.addEventListener("click", () => actions.classList.toggle("open"));
  }

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = searchForm.querySelector("input").value.trim();
      window.location.href = "products.html" + (q ? "?search=" + encodeURIComponent(q) : "");
    });
  }

  // Highlight active department tab based on current URL
  const params = new URLSearchParams(window.location.search);
  const dept = params.get("department");
  document.querySelectorAll(".dept-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.department === (dept || ""));
  });

  // Swap "Login" for the user's name once logged in
  const accountLink = document.getElementById("account-link");
  if (accountLink) {
    const user = Auth.getUser();
    if (user) {
      accountLink.querySelector(".icon").textContent = "👤";
      accountLink.querySelector(".label").textContent = user.name.split(" ")[0];
      accountLink.href = "account.html";
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
