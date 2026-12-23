/* Phase 2: accessible interactions for the original portfolio. */
(() => {
  "use strict";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const motion = () => !reduceMotion.matches;
  const pointer = event => motion() && finePointer.matches && event.pointerType === "mouse";

  // Original detailed case study tabs, and the optional Phase 1 project grid.
  const controls = document.querySelector(".work-controls");
  const tabs = [...document.querySelectorAll(".work-tab")];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const tablist = document.querySelector(".work-tabs");
  const caseStudies = document.querySelector(".case-studies");
  const grid = document.querySelector(".work-grid");
  const toggle = document.querySelector(".view-toggle");
  let overview = false;
  function selectTab(index, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      tab.classList.toggle("active", i === index);
      panels[i].hidden = i !== index;
      panels[i].classList.toggle("is-selected", i === index);
    });
    if (focus) tabs[index].focus({ preventScroll: true });
    const a = tabs[index].getBoundingClientRect(), b = tablist.getBoundingClientRect();
    if (a.left < b.left) tablist.scrollLeft += a.left - b.left - 5;
    if (a.right > b.right) tablist.scrollLeft += a.right - b.right + 5;
  }
  function setOverview(value) {
    overview = value;
    grid.hidden = !value;
    caseStudies.hidden = value;
    tablist.hidden = value;
    controls.classList.toggle("is-overview", value);
    toggle.setAttribute("aria-pressed", String(value));
    toggle.textContent = value ? "← Case study view" : "▦ Grid view";
  }
  function revealHashPanel() {
    const index = panels.findIndex(panel => "#" + panel.id === location.hash);
    if (index >= 0) {
      setOverview(false); selectTab(index);
      requestAnimationFrame(() => panels[index].scrollIntoView({ block: "start" }));
    }
  }
  if (controls && panels.length && panels.every(Boolean) && grid && caseStudies && toggle) {
    panels.forEach((panel, i) => { panel.setAttribute("role","tabpanel"); panel.setAttribute("aria-labelledby",tabs[i].id); panel.tabIndex = 0; });
    controls.hidden = false; selectTab(0);
    tabs.forEach((tab,i) => {
      tab.addEventListener("click", () => selectTab(i));
      tab.addEventListener("keydown", event => {
        const next = { ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1 }[event.key];
        if (next !== undefined) { event.preventDefault(); selectTab(next,true); }
      });
    });
    toggle.addEventListener("click", () => setOverview(!overview));
    addEventListener("hashchange",revealHashPanel);
    revealHashPanel();
  }

  // Pausable marquee, including when the OS changes motion preferences.
  const marquee = document.querySelector(".marquee-wrap");
  const pause = document.querySelector(".marquee-toggle");
  function updateMarquee() { marquee.classList.toggle("is-animated",motion()); pause.hidden = !motion(); }
  pause.addEventListener("click", () => {
    const paused = marquee.classList.toggle("is-paused");
    pause.setAttribute("aria-pressed",String(paused)); pause.textContent = paused ? "Play" : "Pause";
  });
  reduceMotion.addEventListener("change",updateMarquee);
  updateMarquee();

  // Native cursor remains visible; decoration uses at most one scheduled frame.
  const trail = document.getElementById("cursor-trail");
  let frame = 0, last;
  document.addEventListener("pointermove",event => {
    if (!pointer(event)) return; last = event;
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0; if (!pointer(last)) return;
      trail.style.left = last.clientX + "px"; trail.style.top = last.clientY + "px";
      trail.classList.add("is-active"); trail.classList.toggle("is-link",Boolean(last.target.closest("a,button,summary,input")));
    });
  },{passive:true});
  document.documentElement.addEventListener("pointerleave",() => trail.classList.remove("is-active"));
  addEventListener("blur",() => trail.classList.remove("is-active"));
  reduceMotion.addEventListener("change",() => trail.classList.remove("is-active"));
  finePointer.addEventListener("change",() => trail.classList.remove("is-active"));

  // Bounded portrait tilt, localized spotlights, AI card border and process-card color field.
  for (const card of document.querySelectorAll(".spotlight,.hiw-card")) {
    card.addEventListener("pointermove",event => {
      if (!pointer(event)) return;
      const rect = card.getBoundingClientRect(), x = event.clientX-rect.left, y = event.clientY-rect.top;
      card.style.setProperty("--spot-x",x+"px"); card.style.setProperty("--spot-y",y+"px");
      if(card.classList.contains("comet-inner")){
        const clamp = n => Math.max(-8,Math.min(8,n));
        card.style.setProperty("--tilt-x",clamp(8-y/rect.height*16)+"deg");
        card.style.setProperty("--tilt-y",clamp(x/rect.width*16-8)+"deg");
      }
      if(card.classList.contains("ai-card")) {
        card.style.setProperty("--active",1); card.style.setProperty("--start",Math.atan2(y-rect.height/2,x-rect.width/2)*180/Math.PI+90);
      }
    },{passive:true});
    card.addEventListener("pointerleave",() => {
      card.style.setProperty("--tilt-x","0deg"); card.style.setProperty("--tilt-y","0deg"); card.style.setProperty("--active",0);
    });
  }

  // One-shot entrance transitions, counter and skill-bar motion. Content exists without JS.
  if(motion() && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(entries => {
      for(const {target,isIntersecting} of entries) if(isIntersecting){
        target.classList.remove("is-pending"); target.classList.add("is-visible"); reveal.unobserve(target);
      }
    },{threshold:0.05,rootMargin:"0px 0px 30px 0px"});
    document.querySelectorAll(".reveal").forEach(el => {
      if(el.getBoundingClientRect().top>innerHeight+30){el.classList.add("is-pending");reveal.observe(el);}
    });
    const counters = new IntersectionObserver(entries => {
      for(const {target,isIntersecting} of entries) {
        if(!isIntersecting) continue; counters.unobserve(target); if(!motion()) continue;
        if(target.classList.contains("skills-wrap")){target.classList.add("is-animating");continue;}
        const final=target.textContent.trim(), n=parseInt(final,10); if(!Number.isFinite(n))continue;
        let start;
        const animate=now => {
          if(!motion()){target.textContent=final;return;}
          start??=now; const f=Math.min((now-start)/780,1);
          target.textContent=f===1?final:Math.round(n*(1-(1-f)**3))+(final.endsWith("%")?"%":"");
          if(f<1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      }
    },{threshold:.3});
    document.querySelectorAll(".impact-num,.skills-wrap").forEach(el=>counters.observe(el));
  }

  // Read progress and section navigation.
  const navLinks=[...document.querySelectorAll(".desktop-nav a,.mobile-dock a")];
  const sections=[...document.querySelectorAll("main section[id]")];
  const progress=document.querySelector(".reading-progress");
  let navFrame=0;
  function updateNav(){
    let active="hero"; const marker=Math.min(innerHeight*.3,240);
    for(const section of sections)if(section.getBoundingClientRect().top<=marker)active=section.id;
    const max=document.documentElement.scrollHeight-innerHeight;
    if(max>0&&scrollY>=max-40)active="contact";
    const mobileActive=["hero","work","about","contact"].includes(active)?active:"work";
    navLinks.forEach(link=>{
      const id=link.closest(".mobile-dock")?mobileActive:active;
      if(link.hash==="#"+id)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
    });
    progress.style.transform="scaleX("+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+")";
    navFrame=0;
  }
  function scheduleNav(){if(!navFrame)navFrame=requestAnimationFrame(updateNav);}
  addEventListener("scroll",scheduleNav,{passive:true});addEventListener("resize",scheduleNav,{passive:true});scheduleNav();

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
      if (link) {
        dialog.close();
        if (link.hash.startsWith("#tab-")) requestAnimationFrame(revealHashPanel);
      }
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
