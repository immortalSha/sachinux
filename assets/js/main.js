/* Progressive enhancement: the page and all case-study links work without JS. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  // Original pointer-following spotlight: only on fine pointers.
  if (!reduceMotion.matches && finePointer.matches) {
    for (const card of document.querySelectorAll(".spotlight")) {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
      }, { passive: true });
    }
  }

  // Scroll entry effects never prevent content access when JS is unavailable.
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-pending");
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px 30px 0px" });

    for (const element of document.querySelectorAll(".reveal")) {
      if (element.getBoundingClientRect().top > window.innerHeight + 30) {
        element.classList.add("is-pending");
        observer.observe(element);
      }
    }
  }

  // Track the section closest to the reading position and update both navs.
  const navLinks = [...document.querySelectorAll(".desktop-nav a, .mobile-dock a")];
  const sectionIds = [...new Set(navLinks.map((link) => link.hash).filter(Boolean))];
  const sections = sectionIds.map((id) => document.getElementById(id.slice(1))).filter(Boolean);
  const readingSections = [...sections].sort((a, b) => {
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
  let navFrame = 0;
  function updateNav() {
    const position = Math.min(window.innerHeight * 0.3, 240);
    let active = "hero";
    for (const section of readingSections) {
      if (section.getBoundingClientRect().top <= position) active = section.id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      active = "contact";
    }
    for (const link of navLinks) {
      if (link.hash === "#" + active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    navFrame = 0;
  }
  function scheduleNav() {
    if (!navFrame) navFrame = requestAnimationFrame(updateNav);
  }
  window.addEventListener("scroll", scheduleNav, { passive: true });
  window.addEventListener("resize", scheduleNav, { passive: true });
  scheduleNav();

  // Accessible native dialog with client-side search and keyboard shortcuts.
  const dialog = document.getElementById("command-dialog");
  const search = document.getElementById("command-search");
  const commandToggle = document.querySelector("[data-command-open]");
  if (dialog && search && commandToggle && typeof dialog.showModal === "function") {
    commandToggle.hidden = false;
    const results = [...dialog.querySelectorAll(".command-list li")];
    const empty = dialog.querySelector(".command-empty");
    let lastFocus = null;

    function filterResults() {
      const query = search.value.trim().toLowerCase();
      let count = 0;
      for (const item of results) {
        item.hidden = !item.textContent.toLowerCase().includes(query);
        if (!item.hidden) count++;
      }
      empty.hidden = count !== 0;
    }

    function openCommand() {
      if (dialog.open) return;
      lastFocus = document.activeElement;
      search.value = "";
      filterResults();
      dialog.showModal();
      search.focus();
    }

    commandToggle.addEventListener("click", openCommand);
    dialog.querySelector("[data-command-close]").addEventListener("click", () => dialog.close());
    search.addEventListener("input", filterResults);
    search.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter") {
        const firstMatch = results.find((item) => !item.hidden)?.querySelector("a");
        if (firstMatch) {
          event.preventDefault();
          if (event.key === "Enter") firstMatch.click();
          else firstMatch.focus();
        }
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      }
      const link = event.target.closest(".command-list a");
      if (link) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    });
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) dialog.close();
        else openCommand();
      }
    });
  }
})();
