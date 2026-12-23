"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {normalizeHex, luminance, contrastRatio, contrastResult, buttonConfig, activeLabSection} = require("../assets/js/main.js");
const root=path.resolve(__dirname,"..");
const tokens=JSON.parse(fs.readFileSync(path.join(root,"design-system/tokens.json"),"utf8"));
const css=fs.readFileSync(path.join(root,"assets/css/styles.css"),"utf8");
const html=fs.readFileSync(path.join(root,"design-system/index.html"),"utf8");
assert.equal(normalizeHex(" abc "), "#AABBCC");
assert.equal(normalizeHex("#0B5D52"),"#0B5D52");
assert.equal(normalizeHex("xyz"),null);
assert.equal(normalizeHex("#12345"),null);
assert.equal(luminance("#000000"),0);
assert.equal(luminance("#FFFFFF"),1);
assert.equal(contrastRatio("#000","#fff"),21);
assert.equal(contrastRatio("#FFF","#000"),21);
assert.equal(contrastRatio("#0B5D52","#0B5D52"),1);
assert.equal(contrastResult("invalid","#fff"),null);
assert.equal(contrastResult("#767676","#fff").normal,true);
assert.equal(contrastResult("#777777","#fff").normal,false);
assert.equal(contrastResult("#949494","#fff").large,true);
assert.equal(contrastResult("#959595","#fff").large,false);
const light=css.match(/\/\* Canonical demonstration values[^]*?\*\/\s*\.ds-lab\s*\{([^}]*)\}/)?.[1];
const dark=css.match(/\.ds-lab\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1];
assert.ok(light&&dark,"Missing CSS token mappings");
const map = block=>Object.fromEntries([...block.matchAll(/--ds-([\w-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
const mappings={light:map(light),dark:map(dark)};
for(const [key,value] of Object.entries(tokens.semantic.color)){
  for(const mode of ["light","dark"])assert.equal(mappings[mode][key],value[mode],key+" "+mode);
  assert.ok(html.includes('data-token-value="'+key+'"'),"Missing visible token "+key);
}
for(const [key,value] of Object.entries(tokens.foundation.dimension))assert.equal(mappings.light[key],value,key);
for(const mode of ["light","dark"]){
  const m=mappings[mode];
  const pairs=[["text-primary","surface-panel"],["text-primary","surface-canvas"],["text-secondary","surface-panel"],["text-secondary","surface-canvas"],["action-on-primary","action-primary"],["action-on-primary","action-hover"],["success-text","success-bg"],["warning-text","warning-bg"],["danger-text","danger-bg"],["info-text","info-bg"],["action-primary","surface-panel"],["action-primary","surface-canvas"]];
  for(const [fg,bg] of pairs){
    const ratio=contrastRatio(m[fg],m[bg]);
    assert.ok(ratio>=4.5,mode+" "+fg+" vs "+bg+" "+ratio.toFixed(3));
  }
}
let combos=0;
for(const variant of ["primary","secondary","ghost","danger"])for(const size of ["sm","md","lg"])for(const state of ["default","disabled","focus","loading"])for(const icon of [true,false]){
  const conf=buttonConfig(variant,size,state,icon);
  assert.ok(conf);
  assert.ok(conf.classes.includes("dl-"+variant)&&conf.classes.includes("dl-"+size));
  assert.equal(conf.disabled,state==="disabled"||state==="loading");
  assert.equal(conf.loading,state==="loading");
  assert.equal(conf.markup.includes("aria-busy"),state==="loading");
  assert.equal(conf.markup.includes("disabled"),state==="disabled"||state==="loading");
  assert.equal(conf.markup.includes("demo-focus"),state==="focus");
  combos++;
}
assert.equal(buttonConfig("unknown","md","default",false),null);
console.log("PASS: 17 semantic theme pairs and 13 dimensions match CSS; contrast benchmarks and 24 accessible text pairs; "+combos+" button configurations.");


// Sidebar regression checks: native groups, complete anchor coverage, scroll selection, one rail.
const menu=html.match(/<nav class="branched-menu"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
assert.ok(menu,"Missing lab navigation");
assert.doesNotMatch(menu,/bm-reach|<svg/i,"No duplicate reach or branch markup");
assert.doesNotMatch(css,/\.bm-reach|\.bm-item::before|\.bm-item::after|\.bm-list li::before|\.bm-head::before|\.branched-menu::before/,"No decorative branch or duplicate rail CSS");
assert.match(css,/\.branched-menu\s*\{[^}]*border-left:1px solid var\(--bm-line\)/,"One neutral vertical rail");
assert.match(css,/\.bm-item\[aria-current="location"\]\s*\{[^}]*color:var\(--bm-accent\)/,"Active label uses the accent color");
const groups=[...menu.matchAll(/<details class="bm-section" open>([\s\S]*?)<\/details>/g)].map(m=>m[1]);
assert.equal(groups.length,2,"Both native disclosure groups must be open initially");
assert.match(groups[0],/<summary class="bm-head">Foundations/);
assert.match(groups[1],/<summary class="bm-head">Library/);
const groupIds=groups.map(group=>[...group.matchAll(/class="bm-item" href="#([^"]+)"/g)].map(m=>m[1]));
assert.deepEqual(groupIds,[["tokens","typography","layout"],["components","forms","status","accessibility","handoff"]]);
const sections=[...html.matchAll(/<section class="lab-section" id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(groupIds.flat(),sections,"Every menu item must target exactly one section in page order");
const stacked=sections.map((id,index)=>({id,top:index*100-100}));
assert.equal(activeLabSection([],150),null);
assert.equal(activeLabSection(stacked,-200),"tokens");
assert.equal(activeLabSection(stacked,0),"typography");
assert.equal(activeLabSection(stacked,100),"layout");
assert.equal(activeLabSection(stacked,200),"components");
assert.equal(activeLabSection(stacked,450),"status");
assert.equal(activeLabSection(stacked,599),"accessibility");
assert.equal(activeLabSection(stacked,0,true),"handoff");
console.log("PASS: single neutral rail, two disclosure groups, eight ordered fragment links and eight scroll-selection scenarios.");
