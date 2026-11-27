// Renders the deal grid and wires up search, filters and sorting.
// All state lives in this module; deals come from deals.js. No network.
import { DEALS, CHECKED, CHECKED_NOTE, SIGNAL_LABEL, SIGNAL_ORDER, discountPct, saving, money } from "./deals.js";

const grid = document.getElementById("grid");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("q");
const catEl = document.getElementById("cat");
const storeEl = document.getElementById("store");
const discEl = document.getElementById("disc");
const sortEl = document.getElementById("sort");
const emptyEl = document.getElementById("empty");
const resetBtn = document.getElementById("reset");

function fillSelect(el, values) {
  for (const v of values) {
    const o = document.createElement("option");
    o.value = v; o.textContent = v;
    el.appendChild(o);
  }
}
fillSelect(catEl, [...new Set(DEALS.map(d => d.category))].sort());
fillSelect(storeEl, [...new Set(DEALS.map(d => d.store))].sort());

function card(d) {
  const pct = discountPct(d);
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML =
    '<div class="card-top"><span class="cat">' + esc(d.category) + '</span>' +
    '<span class="badge">−' + pct + '%</span></div>' +
    '<h3>' + esc(d.name) + '</h3>' +
    '<p class="store">' + esc(d.store) + '</p>' +
    '<p class="prices"><span class="sale">' + money(d.sale) + '</span> ' +
    '<span class="usual">' + money(d.usual) + '</span> ' +
    '<span class="save">save ' + money(saving(d)) + '</span></p>' +
    '<p class="signal sig-' + d.signal + '">' + SIGNAL_LABEL[d.signal] + '</p>' +
    '<p class="why">' + esc(d.why) + '</p>' +
    '<p class="checked">Price checked ' + esc(CHECKED) + '<br>Source: ' + esc(d.source) + '</p>' +
    '<a class="cta" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' ↗</a>';
  return el;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function currentList() {
  const q = searchEl.value.trim().toLowerCase();
  const cat = catEl.value, store = storeEl.value, minDisc = +discEl.value;
  let list = DEALS.filter(d =>
    (!q || (d.name + " " + d.store + " " + d.category).toLowerCase().includes(q)) &&
    (!cat || d.category === cat) &&
    (!store || d.store === store) &&
    discountPct(d) >= minDisc
  );
  const mode = sortEl.value;
  const by = {
    verdict: (a, b) => SIGNAL_ORDER[a.signal] - SIGNAL_ORDER[b.signal] || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.sale - b.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  }[mode] || ((a, b) => 0);
  return list.sort(by);
}

function render() {
  const list = currentList();
  grid.innerHTML = "";
  for (const d of list) grid.appendChild(card(d));
  countEl.textContent = list.length + " of " + DEALS.length + " deals";
  emptyEl.hidden = list.length !== 0;
}

for (const el of [searchEl, catEl, storeEl, discEl, sortEl]) {
  el.addEventListener("input", render);
}
// Shareable filtered views: ?q=dyson&cat=Home&store=Walmart&disc=50&sort=discount
// presets the controls on load, so a filtered list can be linked to directly.
const params = new URLSearchParams(location.search);
if (params.get("q")) searchEl.value = params.get("q");
if (params.get("cat") && [...catEl.options].some(o => o.value === params.get("cat"))) catEl.value = params.get("cat");
if (params.get("store") && [...storeEl.options].some(o => o.value === params.get("store"))) storeEl.value = params.get("store");
if (["0", "20", "30", "40", "50"].includes(params.get("disc"))) discEl.value = params.get("disc");
if (["verdict", "discount", "saving", "price", "name"].includes(params.get("sort"))) sortEl.value = params.get("sort");
resetBtn.addEventListener("click", () => {
  searchEl.value = ""; catEl.value = ""; storeEl.value = ""; discEl.value = "0"; sortEl.value = "verdict";
  render();
});

document.getElementById("checked-note").textContent = CHECKED_NOTE;
document.getElementById("checked-line").textContent = "Prices checked " + CHECKED + ".";
render();
