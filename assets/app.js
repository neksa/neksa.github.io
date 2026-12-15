(function () {
  const root = document.documentElement;
  const toggleBtn = document.querySelector("[data-theme-toggle]");

  function updateToggleLabel(theme) {
    if (!toggleBtn) return;
    toggleBtn.textContent = theme === "dark" ? "Light" : "Dark";
    toggleBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  const currentTheme = root.getAttribute("data-theme") || "light";
  updateToggleLabel(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {}
      updateToggleLabel(next);
    });
  }

  // Interactive category/tag filtering
  const filterBars = document.querySelectorAll("[data-filter-bar]");
  filterBars.forEach(function (bar) {
    const groupName = bar.getAttribute("data-filter-bar");
    const items = document.querySelectorAll(`[data-filter-group="${groupName}"]`);
    const buttons = bar.querySelectorAll("[data-filter]");

    function applyFilter(value) {
      buttons.forEach(function (btn) {
        const active = btn.getAttribute("data-filter") === value;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      items.forEach(function (item) {
        const tokens = (item.getAttribute("data-filter-tags") || "")
          .split("|")
          .map(function (s) {
            return s.trim().toLowerCase();
          });
        const show = value === "all" || tokens.includes(value.toLowerCase());
        item.classList.toggle("is-hidden", !show);
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"));
      });
    });

    // Optional URL query ?filter=...
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("filter");
    if (initial) {
      const match = Array.from(buttons).find(
        (b) => (b.getAttribute("data-filter") || "").toLowerCase() === initial.toLowerCase()
      );
      if (match) applyFilter(match.getAttribute("data-filter"));
    }
  });

  // Active TOC highlight on essay pages
  const tocLinks = document.querySelectorAll(".toc a[href^='#']");
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    const headingEls = Array.from(tocLinks)
      .map(function (link) {
        const id = link.getAttribute("href").slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          tocLinks.forEach(function (link) {
            link.classList.toggle("is-current", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-15% 0px -70% 0px" }
    );

    headingEls.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
