(() => {
  "use strict";
  const ready = (fn) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once: true }) : fn();
  ready(() => {
    const $ = (s, root = document) => root.querySelector(s);
    const $$ = (s, root = document) => [...root.querySelectorAll(s)];
    const navbar = $("#navbar"), toggle = $("#menu-toggle"), menu = $("#nav-menu"), top = $("#scroll-top"), loader = $("#page-loader"), languageButton = $("#language-toggle");
    const closeMenu = () => {
      if (!menu || !toggle) return;
      menu.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
    };
    if (toggle && menu) {
      toggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const open = menu.classList.toggle("open");
        toggle.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      });
      $$(".nav-link", menu).forEach(link => link.addEventListener("click", closeMenu));
      document.addEventListener("click", event => { if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu(); });
      document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
      window.addEventListener("resize", () => { if (window.innerWidth > 980) closeMenu(); }, { passive: true });
    }

    const setLanguage = (language) => {
      const selected = language === "bn" ? "bn" : "en";
      document.documentElement.lang = selected;
      document.body.classList.toggle("lang-bn", selected === "bn");
      $$("[data-en][data-bn]").forEach(element => {
        const value = element.dataset[selected];
        if (value !== undefined) element.innerHTML = value;
      });
      if (languageButton) {
        languageButton.textContent = selected === "bn" ? "English" : "বাংলা";
        languageButton.setAttribute("aria-label", selected === "bn" ? "Switch language to English" : "বাংলায় পরিবর্তন করুন");
      }
      const title = $("title[data-en][data-bn]");
      if (title) document.title = title.dataset[selected];
      const description = $('meta[name="description"]');
      if (description) description.content = selected === "bn"
        ? "আকতার হোসেন — কক্সবাজারের শিক্ষক, ডিজিটাল ক্রিয়েটর ও ওয়েব ডেভেলপার।"
        : "Akter Hossen — educator, digital creator and web developer from Cox's Bazar, Bangladesh.";
      try { localStorage.setItem("akter-portfolio-language", selected); } catch (_) {}
    };
    let savedLanguage = "en";
    try { savedLanguage = localStorage.getItem("akter-portfolio-language") || "en"; } catch (_) {}
    setLanguage(savedLanguage);
    languageButton?.addEventListener("click", () => setLanguage(document.documentElement.lang === "bn" ? "en" : "bn"));

    $$("a[href^='#']").forEach(link => link.addEventListener("click", event => {
      const target = $(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", link.getAttribute("href"));
    }));

    const update = () => {
      navbar?.classList.toggle("scrolled", scrollY > 35);
      top?.classList.toggle("visible", scrollY > 550);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    top?.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));

    const sections = $$("main section[id]"), links = $$(".nav-link");
    if ("IntersectionObserver" in window) {
      const navObserver = new IntersectionObserver(entries => {
        const item = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!item) return;
        links.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + item.target.id));
      }, { rootMargin: "-25% 0px -60% 0px", threshold: [.05, .2] });
      sections.forEach(section => navObserver.observe(section));
    }

    const reveal = $$("[data-reveal]");
    reveal.forEach((element, index) => element.style.setProperty("--delay", String(Math.min(index % 6, 5) * 70) + "ms"));
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const revealObserver = new IntersectionObserver((entries, observer) => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("revealed"); observer.unobserve(entry.target); }
      }), { threshold: .08, rootMargin: "0px 0px -35px" });
      reveal.forEach(element => revealObserver.observe(element));
    } else reveal.forEach(element => element.classList.add("revealed"));


    // Persistent light/dark theme.
    const themeButton = $("#theme-toggle");
    const setTheme = (theme) => {
      const dark = theme === "dark";
      document.body.classList.toggle("dark-mode", dark);
      if (themeButton) {
        themeButton.textContent = dark ? "☀" : "☾";
        themeButton.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
        themeButton.title = dark ? "Switch to light theme" : "Switch to dark theme";
      }
      const themeMeta = $('meta[name="theme-color"]');
      if (themeMeta) themeMeta.content = dark ? "#080f1d" : "#f5f2ea";
      try { localStorage.setItem("akter-portfolio-theme", dark ? "dark" : "light"); } catch (_) {}
    };
    let savedTheme = "light";
    try { savedTheme = localStorage.getItem("akter-portfolio-theme") || "light"; } catch (_) {}
    setTheme(savedTheme);
    themeButton?.addEventListener("click", () => setTheme(document.body.classList.contains("dark-mode") ? "light" : "dark"));

    // Contact messages are composed in WhatsApp; this site does not store submissions.
    const contactForm = $("#contact-form");
    contactForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const name = $("#contact-name")?.value.trim() || "";
      const email = $("#contact-email")?.value.trim() || "";
      const message = $("#contact-message")?.value.trim() || "";
      const lines = ["Hello Akter,", "", "My name: " + name, email ? "Email: " + email : "", "", message].filter(Boolean);
      const status = $("#form-status");
      if (status) status.textContent = document.documentElement.lang === "bn" ? "WhatsApp-এ বার্তাটি যাচাই করে পাঠিয়ে দিন।" : "Review your message in WhatsApp and press Send.";
      window.open("https://wa.me/8801884197276?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener,noreferrer");
    });

    // Reading progress indicator.
    const progress = $("#scroll-progress span");
    const updateProgress = () => {
      if (!progress) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const amount = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
      progress.style.width = amount + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    // Installable/offline support for the static portfolio.
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}), { once: true });
    }

    $("#footer-year")?.replaceChildren(String(new Date().getFullYear()));
    $$('a[target="_blank"]').forEach(anchor => anchor.rel = "noopener noreferrer");
    if (loader) {
      const hideLoader = () => { loader.classList.add("hidden"); window.setTimeout(() => loader.remove(), 700); };
      if (document.readyState === "complete") hideLoader();
      else window.addEventListener("load", hideLoader, { once: true });
    }
  });
})();