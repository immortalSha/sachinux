/* Phase 2: accessible interactions for the original portfolio. */
(() => {
  "use strict";
  if (typeof document === "undefined" || !document.getElementById("hero")) return;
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
      trail.style.setProperty("--cursor-x", last.clientX + "px"); trail.style.setProperty("--cursor-y",last.clientY + "px");
      trail.classList.add("is-active"); trail.classList.toggle("is-link",Boolean(last.target.closest("a,button,summary,input")));
    });
  },{passive:true});
  function hideTrail() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    trail.classList.remove("is-active");
  }
  document.documentElement.addEventListener("pointerleave",hideTrail);
  addEventListener("blur",hideTrail);
  reduceMotion.addEventListener("change",hideTrail);
  finePointer.addEventListener("change",hideTrail);

  // Bounded portrait tilt, localized spotlights, AI card border and process-card color field.
  for (const card of document.querySelectorAll(".spotlight,.hiw-card")) {
    let cardFrame = 0, latest;
    function updateSpotlight() {
      cardFrame = 0;
      if (!latest || !pointer(latest)) return;
      const rect = card.getBoundingClientRect(), x = latest.clientX-rect.left, y = latest.clientY-rect.top;
      card.style.setProperty("--spot-x",x+"px"); card.style.setProperty("--spot-y",y+"px");
      if(card.classList.contains("comet-inner") && rect.width && rect.height){
        const clamp = n => Math.max(-8,Math.min(8,n));
        card.style.setProperty("--tilt-x",clamp(8-y/rect.height*16)+"deg");
        card.style.setProperty("--tilt-y",clamp(x/rect.width*16-8)+"deg");
      }
      if(card.classList.contains("ai-card")) {
        card.style.setProperty("--active",1); card.style.setProperty("--start",Math.atan2(y-rect.height/2,x-rect.width/2)*180/Math.PI+90);
      }
    }
    function resetSpotlight() {
      if (cardFrame) cancelAnimationFrame(cardFrame);
      cardFrame = 0; latest = null;
      card.style.setProperty("--tilt-x","0deg"); card.style.setProperty("--tilt-y","0deg"); card.style.setProperty("--active",0);
    }
    card.addEventListener("pointermove",event => {
      if (!pointer(event)) return;
      latest=event;
      if(!cardFrame) cardFrame=requestAnimationFrame(updateSpotlight);
    },{passive:true});
    card.addEventListener("pointerleave",resetSpotlight);
    reduceMotion.addEventListener("change",resetSpotlight);
    finePointer.addEventListener("change",resetSpotlight);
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
    document.querySelectorAll(".impact-count,.skills-wrap").forEach(el=>counters.observe(el));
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
    const commandStatus = document.getElementById("command-status");
    let lastFocus = null, destination = null;

    function filterResults() {
      const query = search.value.trim().toLowerCase();
      let count = 0;
      for (const item of results) {
        item.hidden = !item.textContent.toLowerCase().includes(query);
        if (!item.hidden) count++;
      }
      empty.hidden = count !== 0;
      if (commandStatus) commandStatus.textContent = count === 0 ? "No matching results." : count + (count === 1 ? " result found." : " results found.");
    }

    function openCommand() {
      if (dialog.open) return;
      lastFocus = document.activeElement;
      destination = null;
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
        const href = link.getAttribute("href");
        destination = href?.startsWith("#") ? document.getElementById(href.slice(1)) : null;
        dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      if (destination) {
        const target = destination;
        destination = null;
        requestAnimationFrame(() => {
          if (target.id.startsWith("tab-")) revealHashPanel();
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        });
      } else if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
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

/* Phase 4 — standalone design lab. Pure utilities are exported only for the Node smoke test. */
(() => {
  "use strict";
  function normalizeHex(value) {
    if (typeof value !== "string") return null;
    const hex = value.trim().replace(/^#/, "");
    if (/^[\da-f]{3}$/i.test(hex)) return "#" + [...hex].map(c => c.repeat(2)).join("").toUpperCase();
    return /^[\da-f]{6}$/i.test(hex) ? "#" + hex.toUpperCase() : null;
  }
  function luminance(value) {
    const hex = normalizeHex(value);
    if (!hex) return null;
    const rgb = [1,3,5].map(index => parseInt(hex.slice(index,index+2),16)/255);
    const lin = rgb.map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
    return .2126*lin[0]+.7152*lin[1]+.0722*lin[2];
  }
  function contrastRatio(fg,bg) {
    const a = luminance(fg), b = luminance(bg);
    if (a === null || b === null) return null;
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  }
  function contrastResult(fg,bg) {
    const ratio = contrastRatio(fg,bg);
    return ratio === null ? null : {ratio, normal: ratio >= 4.5, large: ratio >= 3};
  }
  const variantLabels = {primary:"Continue", secondary:"Review", ghost:"Learn more", danger:"Remove sample"};
  const statusValues = {info:"◷ Coming due",warning:"! Due",danger:"! Overdue",success:"✓ Complete"};
  function buttonConfig(variant, size, state, icon) {
    if (!Object.hasOwn(variantLabels,variant) || !["sm","md","lg"].includes(size) || !["default","focus","disabled","loading"].includes(state)) return null;
    const loading = state === "loading";
    const disabled = loading || state === "disabled";
    const label = loading ? "Loading" : variantLabels[variant];
    const classes = ["dl-button", "dl-"+variant, "dl-"+size, ...(state === "focus" ? ["demo-focus"] : [])].join(" ");
    const iconHTML = loading ? '<span class="dl-spinner" aria-hidden="true"></span> ' : icon ? '<span aria-hidden="true">↗</span> ' : "";
    const attributes = (disabled ? " disabled" : "") + (loading ? ' aria-busy="true"' : "");
    return {classes,label,disabled,loading,iconHTML,markup:'<button type="button" class="'+classes+'"'+attributes+'>\n  '+iconHTML+label+'\n</button>'};
  }
  // Pure section-selection rule shared by the lab scroll spy and regression checks.
  function activeLabSection(sections, marker, atBottom = false) {
    if (!sections.length) return null;
    if (atBottom) return sections[sections.length - 1].id;
    let active = sections[0].id;
    for (const section of sections) {
      if (section.top <= marker) active = section.id;
    }
    return active;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {normalizeHex, luminance, contrastRatio, contrastResult, buttonConfig, activeLabSection};
  }
  if (typeof document === "undefined") return;
  const lab = document.querySelector(".ds-lab");
  if (!lab) return;
  const byId = id => document.getElementById(id);
  const all = (selector,root=lab) => [...root.querySelectorAll(selector)];
  all("[data-js-only]").forEach(el => { el.hidden=false; });

  // Branched sidebar navigation: native details plus accessible hash links.
  // No route changes or JavaScript-only controls: the content remains navigable without JS.
  const menu = lab.querySelector(".branched-menu");
  if (menu) {
    const links = all(".bm-item",menu);
    const groups = all(".bm-section",menu);
    const items = links.map(link=>({link,section:byId(link.hash.slice(1))})).filter(item=>item.section);
    let selected = null, frame = 0, lockUntil = 0, unlockTimer = 0;

    function syncBranches() {
      for (const group of groups) {
        const tree=group.querySelector(".bm-tree");
        const link=group.querySelector('.bm-item[aria-current="location"]');
        const reach=group.open && link
          ? Math.max(0,link.getBoundingClientRect().top-tree.getBoundingClientRect().top+link.offsetHeight/2-10)
          : 0;
        tree.style.setProperty("--bm-path",reach+"px");
      }
    }
    function markActive(id, reveal = false) {
      const item=items.find(entry=>entry.section.id===id);
      if(!item) return;
      const group=item.link.closest(".bm-section");
      if(reveal && !group.open)group.open=true;
      if(selected!==id) {
        selected=id;
        links.forEach(link=>{
          if(link===item.link)link.setAttribute("aria-current","location");
          else link.removeAttribute("aria-current");
        });
        groups.forEach(entry=>entry.toggleAttribute("data-active",entry===group));
      }
      syncBranches();
    }
    function updateSection() {
      frame=0;
      if(!items.length || performance.now()<lockUntil) return;
      const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
      const margin=parseFloat(getComputedStyle(items[0].section).scrollMarginTop)||0;
      const marker=padding+margin+12;
      const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-5 && scrollY>0;
      const id=activeLabSection(items.map(({section})=>({id:section.id,top:section.getBoundingClientRect().top})),marker,atBottom);
      markActive(id);
    }
    function scheduleSection(){ if(!frame)frame=requestAnimationFrame(updateSection); }
    function selectHash(id) {
      if(!items.some(item=>item.section.id===id))return;
      lockUntil=performance.now()+1200;
      clearTimeout(unlockTimer);
      unlockTimer=setTimeout(()=>{lockUntil=0;scheduleSection();},1250);
      markActive(id,true);
    }
    function hashSelection(){selectHash(location.hash.slice(1));}
    for(const {link,section} of items){
      // Native fragment navigation handles scrolling and browser history.
      section.tabIndex=-1;
      link.addEventListener("click",event=>{
        if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
        selectHash(section.id);
        requestAnimationFrame(()=>section.focus({preventScroll:true}));
      });
    }
    for(const group of groups) group.addEventListener("toggle",()=>requestAnimationFrame(syncBranches));
    addEventListener("hashchange",hashSelection);
    addEventListener("scroll",scheduleSection,{passive:true});
    addEventListener("resize",()=>{syncBranches();scheduleSection();},{passive:true});
    // A manual scroll can take over before a smooth fragment jump finishes.
    function releaseSelection(){lockUntil=0;clearTimeout(unlockTimer);scheduleSection();}
    addEventListener("wheel",releaseSelection,{passive:true});
    addEventListener("touchmove",releaseSelection,{passive:true});
    addEventListener("keydown",event=>{
      if(["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(event.key) &&
          !event.target.closest("input,select,textarea,button,summary")) releaseSelection();
    });
    if("ResizeObserver" in window) {
      const observer=new ResizeObserver(()=>{syncBranches();scheduleSection();});
      groups.forEach(group=>observer.observe(group));
    }
    if(items.some(item=>"#"+item.section.id===location.hash))hashSelection();
    else updateSection();
  }
  const copyStatus=byId("lab-copy-status");
  let toastTimer;
  function toast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    copyStatus.hidden=false;
    copyStatus.textContent=message;
    toastTimer=setTimeout(()=>{copyStatus.hidden=true;},4500);
  }
  async function copyValue(value) {
    if (typeof value !== "string" || !value.trim()) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      toast("Copied to clipboard.");
    } catch {
      // Leave a manual selection available if the current browser denies clipboard access.
      const previous=document.activeElement;
      const field=document.createElement("textarea");
      field.value=value;
      field.setAttribute("aria-label","Copy this value manually");
      field.style.cssText="position:fixed;top:12px;left:12px;max-width:calc(100% - 24px);width:340px;height:120px;z-index:130;padding:10px;border-radius:8px;background:#111;color:#fff;";
      lab.append(field);
      field.focus(); field.select();
      let copied=false;
      try { copied=document.execCommand("copy"); } catch {}
      if (copied) { field.remove(); previous?.focus(); toast("Copied to clipboard."); }
      else {
        const remove=()=>{field.remove();previous?.focus();};
        field.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();remove();}});
        field.addEventListener("blur",()=>field.remove(),{once:true});
        toast("Clipboard blocked. Copy the selected text manually; press Esc to close.");
      }
    }
  }
  const getToken = name => getComputedStyle(lab).getPropertyValue("--ds-"+name).trim();
  const tokenValues=all("[data-token-value]");
  const swatches=all("[data-copy-token]");
  swatches.forEach(button=>{
    button.disabled=false;
    button.addEventListener("click",()=>copyValue(getToken(button.dataset.copyToken)));
  });
  all("[data-copy-target]").forEach(button=>{
    button.hidden=false;
    button.addEventListener("click",()=>copyValue(byId(button.dataset.copyTarget)?.textContent));
  });

  const preset=byId("contrast-preset"), fg=byId("contrast-fg"), bg=byId("contrast-bg");
  const fgPicker=byId("contrast-fg-picker"), bgPicker=byId("contrast-bg-picker");
  const pairs={text:["text-primary","surface-panel"],action:["action-on-primary","action-primary"],warning:["warning-text","warning-bg"],danger:["danger-text","danger-bg"]};
  function updateContrast() {
    const a=normalizeHex(fg.value), b=normalizeHex(bg.value), result=contrastResult(fg.value,bg.value);
    const err=byId("contrast-error");
    fg.setAttribute("aria-invalid",String(!a)); bg.setAttribute("aria-invalid",String(!b));
    if (!result) {
      err.textContent="Enter a valid 3- or 6-digit hex color, such as #12211D.";
      byId("contrast-ratio").textContent="—";
      for(const id of ["contrast-normal","contrast-large"]){const el=byId(id);el.textContent="—";el.className="lab-result-status";}
      return;
    }
    err.textContent="";
    fgPicker.value=a; bgPicker.value=b;
    const sample=byId("contrast-sample");sample.style.color=a;sample.style.backgroundColor=b;
    byId("contrast-ratio").textContent=result.ratio.toFixed(3)+":1";
    for(const [id,pass] of [["contrast-normal",result.normal],["contrast-large",result.large]]){
      const el=byId(id);el.textContent=pass?"✓ Pass":"✕ Fail";el.className="lab-result-status "+(pass?"pass":"fail");
    }
  }
  function applyPreset() {
    const pair=pairs[preset.value];
    if (pair) { fg.value=getToken(pair[0]);bg.value=getToken(pair[1]); }
    updateContrast();
  }
  preset.addEventListener("change",applyPreset);
  for(const field of [fg,bg]){
    field.addEventListener("input",()=>{preset.value="custom";updateContrast();});
    field.addEventListener("blur",()=>{const color=normalizeHex(field.value);if(color)field.value=color;});
  }
  for(const [picker,field] of [[fgPicker,fg],[bgPicker,bg]]){
    picker.addEventListener("input",()=>{field.value=picker.value.toUpperCase();preset.value="custom";updateContrast();});
  }
  function applyTheme(theme) {
    lab.dataset.theme=theme==="dark"?"dark":"light";
    all(".lab-mode-indicator").forEach(e=>{e.textContent=lab.dataset.theme==="dark"?"Dark theme":"Light theme";});
    tokenValues.forEach(e=>{e.textContent=getToken(e.dataset.tokenValue);});
    byId("theme-code").textContent=tokenValues.map(e=>"--ds-"+e.dataset.tokenValue+": "+getToken(e.dataset.tokenValue)+";").join("\n");
    applyPreset();
  }
  all('input[name="lab-theme"]').forEach(input=>input.addEventListener("change",()=>{if(input.checked)applyTheme(input.value);}));
  applyTheme("light");

  // Property controls generate the preview HTML and update a native, keyboard-accessible button.
  const variant=byId("button-variant"), size=byId("button-size"), state=byId("button-state"), icon=byId("button-icon"), live=byId("live-button");
  function renderButton() {
    const config=buttonConfig(variant.value,size.value,state.value,icon.checked);
    if (!config) return;
    live.className=config.classes;live.disabled=config.disabled;
    live.setAttribute("aria-busy",String(config.loading));
    live.replaceChildren();
    if(config.loading||icon.checked){
      const decoration=document.createElement("span");
      decoration.setAttribute("aria-hidden","true");
      if(config.loading)decoration.className="dl-spinner";else decoration.textContent="↗";
      live.append(decoration);
    }
    const label=document.createElement("span");label.id="live-button-label";label.textContent=config.label;live.append(label);
    byId("button-code").textContent=config.markup;
    byId("button-feedback").textContent=config.loading?"Loading state: busy and disabled. Select Default to interact.":config.disabled?"Disabled state: unavailable to click or focus.":state.value==="focus"?"Focus appearance preview. Use Tab to see actual keyboard focus.":"Try the enabled button. No action is sent to a server.";
  }
  [variant,size,state,icon].forEach(el=>el.addEventListener("change",renderButton));
  byId("button-reset").addEventListener("click",()=>{variant.value="primary";size.value="md";state.value="default";icon.checked=false;renderButton();});
  live.addEventListener("click",()=>{byId("button-feedback").textContent=variantLabels[variant.value]+" activated — local demo only.";});
  renderButton();

  // The form performs local validation only. No data storage, request or submission.
  const form=byId("lab-form"), email=byId("demo-email"), formFeedback=byId("form-feedback");
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const valid=email.validity.valid;
    email.setAttribute("aria-invalid",String(!valid));
    byId("email-help").textContent=valid?"Use a fictional email address for testing.":"Enter a valid example address, such as demo@example.com.";
    formFeedback.textContent=valid?"✓ Example format is valid. No information was submitted.":"Check the highlighted field.";
    formFeedback.classList.toggle("lab-error",!valid);
    if(!valid)email.focus();
  });
  email.addEventListener("input",()=>{
    if(email.getAttribute("aria-invalid")==="true"&&email.validity.valid){email.setAttribute("aria-invalid","false");byId("email-help").textContent="Use a fictional email address for testing.";}
    formFeedback.textContent="";
  });
  const archive=byId("demo-check"), review=byId("demo-switch");
  function updateSelections() {
    const density=lab.querySelector('input[name="density"]:checked')?.value||"comfortable";
    byId("density-preview").classList.toggle("compact",density==="compact");
    byId("density-preview").classList.toggle("review",review.checked);
    byId("archive-row").hidden=!archive.checked;
    byId("demo-review-label").textContent=review.checked?"! Review required":"In progress";
    byId("selection-feedback").textContent=(density==="compact"?"Compact":"Comfortable")+" density · Archive "+(archive.checked?"on":"off")+" · Indicator "+(review.checked?"on":"off");
  }
  [archive,review,...all('input[name="density"]')].forEach(input=>input.addEventListener("change",updateSelections));
  updateSelections();
  const statusSelect=byId("status-select"), status=byId("live-status");
  statusSelect.addEventListener("change",()=>{
    const key=statusSelect.value;
    if(Object.hasOwn(statusValues,key)){status.className="dl-chip dl-chip-"+key;status.textContent=statusValues[key];}
  });
  const dialog=byId("lab-dialog"), opener=byId("dialog-open");
  if(typeof dialog.showModal==="function"){
    opener.addEventListener("click",()=>dialog.showModal());
    all("[data-dialog-action]",dialog).forEach(btn=>btn.addEventListener("click",()=>dialog.close(btn.dataset.dialogAction)));
    dialog.addEventListener("cancel",()=>{dialog.returnValue="cancel";});
    dialog.addEventListener("close",()=>{
      byId("dialog-feedback").textContent=dialog.returnValue==="confirm"?"Review confirmed in this demo. No record changed.":"Dialog cancelled. No record changed.";
      opener.focus({preventScroll:true});
    });
  }else{opener.hidden=true;}
})();
