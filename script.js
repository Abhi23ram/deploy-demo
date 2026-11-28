(function () {
  var THEME_KEY = "deploy-demo-theme";

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (_) {
      // Ignore storage errors in restricted environments.
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    }
  }

  function setStatus(el, text, level) {
    if (!el) return;
    el.textContent = text;
    el.className = "status status-" + level;
  }

  function updateDiagnostics() {
    var cssEl = document.getElementById("css-status");
    if (cssEl) {
      var sentinel = getComputedStyle(document.documentElement)
        .getPropertyValue("--css-sentinel")
        .trim();
      if (sentinel === "loaded") {
        setStatus(cssEl, "Loaded", "ok");
      } else {
        setStatus(cssEl, "Missing", "fail");
      }
    }

    setStatus(document.getElementById("js-status"), "Active", "ok");

    var protocolEl = document.getElementById("protocol-status");
    if (window.location.protocol === "https:") {
      setStatus(protocolEl, "HTTPS", "ok");
    } else if (window.location.protocol === "http:") {
      setStatus(protocolEl, "HTTP (Local/Dev)", "warn");
    } else {
      setStatus(protocolEl, window.location.protocol.replace(":", "").toUpperCase(), "warn");
    }

    var hostEl = document.getElementById("env-host");
    var pathEl = document.getElementById("env-path");
    var protoValEl = document.getElementById("env-protocol");
    var timeEl = document.getElementById("env-time");

    if (hostEl) hostEl.textContent = window.location.host || "local file";
    if (pathEl) pathEl.textContent = window.location.pathname || "/";
    if (protoValEl) protoValEl.textContent = window.location.protocol;
    if (timeEl) timeEl.textContent = new Date().toLocaleTimeString();
  }

  function initControls() {
    var theme = getPreferredTheme();
    applyTheme(theme);

    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(theme);
        try {
          localStorage.setItem(THEME_KEY, theme);
        } catch (_) {
          // Ignore storage errors in restricted environments.
        }
      });
    }

    var count = 0;
    var countEl = document.getElementById("click-count");
    var counterBtn = document.getElementById("counter-btn");
    var resetBtn = document.getElementById("reset-btn");

    if (counterBtn && countEl) {
      counterBtn.addEventListener("click", function () {
        count += 1;
        countEl.textContent = String(count);
      });
    }

    if (resetBtn && countEl) {
      resetBtn.addEventListener("click", function () {
        count = 0;
        countEl.textContent = "0";
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initControls();
    updateDiagnostics();
  });
})();
