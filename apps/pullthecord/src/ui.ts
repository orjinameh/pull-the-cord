import "./sound.ts";
// The scene and the one-tap menu, shared by both phones.
const range = (n) => [...Array(n).keys()];
const coin = (i) => `<g class="coin" style="animation-delay:-${i * 0.13}s"><g class="flip"><circle cx="284" cy="200" r="10" fill="url(#gold)" stroke="#14203a" stroke-width="2.5"/><path d="M284 194v12" stroke="#a86a0c" stroke-width="2.5"/></g></g>`;
const grad = (id, a, b) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * 0.55}" fill="#14203a"/><circle cx="${x + 3.5}" cy="${y - 1.5}" r="${r * 0.2}" fill="#fff"/>`;
const scene = `<svg viewBox="0 -40 400 330" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A raccoon pulls coins from a safe while granny holds the trap cord">
<defs>${grad("fur", "#d5d8e2", "#737887")}${grad("skin", "#c58a5c", "#8d5431")}${grad("gown", "#a87be0", "#55328a")}${grad("cap", "#ff8a70", "#d93a2b")}${grad("sack", "#f0d294", "#b0813f")}${grad("gold", "#ffe680", "#e89a10")}${grad("steel", "#93a6d8", "#3d4c80")}
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b3a68"/><stop offset="1" stop-color="#6f83b8"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
<path d="M-600-600H1000V255H-600Z" fill="url(#wall)"/>
<path d="${range(24).map((i) => `M${i * 50 - 390}-600V205`).join("")}" stroke="#fff" stroke-opacity=".06" stroke-width="16"/>
<path d="M-600 205H1000V255H-600Z" fill="#34457a"/><path d="M-600 205H1000" stroke="#f6f1e7" stroke-width="5"/>
<g stroke="#14203a" stroke-width="3"><rect x="186" y="30" width="64" height="76" rx="30" fill="#14203a"/><path class="moon" d="M224 48a18 18 0 1 0 12 28a15 15 0 0 1-12-28Z" fill="#ffe9a8" stroke="none"/><path d="M218 30v76M186 70h64" stroke="#f6f1e7" stroke-width="4"/></g>
<ellipse class="lamp" cx="150" cy="140" rx="190" ry="170" fill="url(#glow)"/>
<path d="M-600 255H1000V600H-600Z" fill="#b9814f" stroke="#14203a" stroke-width="3"/><path d="M-600 272H1000M40 255l-12 17M150 255l-4 17M260 255l5 17M365 255l13 17" stroke="#8a5a33" stroke-width="2"/>
<g fill="#14203a" opacity=".28"><ellipse cx="100" cy="263" rx="68" ry="8"/><ellipse cx="282" cy="262" rx="44" ry="6"/><ellipse cx="360" cy="264" rx="38" ry="7"/></g>
<g stroke="#14203a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<rect x="244" y="150" width="76" height="108" rx="10" fill="url(#steel)"/><rect x="252" y="158" width="60" height="92" rx="6" fill="none" stroke="#b9c6ee" stroke-width="2"/>
<circle cx="282" cy="200" r="25" fill="#26335e"/><g class="dial"><circle cx="282" cy="200" r="15" fill="url(#steel)"/><path d="M282 180v40M262 200h40" stroke="#dfe6f5"/></g><circle cx="282" cy="200" r="5" fill="#dfe6f5"/>
<g id="coon"><g class="lean">
<g class="tail"><path d="M76 236C20 250 8 196 34 170C40 204 55 214 86 210Z" fill="url(#fur)"/><path d="M27 193l22 6M28 215l24-5M42 231l18-15" stroke-width="8"/></g>
<g class="breathe"><ellipse cx="103" cy="222" rx="36" ry="40" fill="url(#fur)"/><ellipse cx="108" cy="230" rx="21" ry="27" fill="#f1ede4"/></g>
<g class="head"><g class="ears"><path d="M66 134L58 92L98 115ZM146 134L154 92L114 115Z" fill="url(#fur)"/><path d="M71 118l-4-16l17 12ZM141 118l4-16l-17 12Z" fill="#f2a3a0" stroke="none"/></g>
<path d="M56 160q0-48 50-48t50 48l-10 4l6 9q-18 22-46 22t-46-22l6-9Z" fill="url(#fur)"/>
<path d="M61 150q18-28 45-4q27-24 45 4q-6 28-45 10q-39 18-45-10Z" fill="#14203a"/>
<g class="eyes">${eye(87, 148, 10)}${eye(125, 148, 10)}</g>
<path class="lids" d="M75 138q12 3 24 10M137 138q-12 3-24 10" stroke="#8b8f9c" stroke-width="6"/>
<ellipse cx="106" cy="176" rx="20" ry="15" fill="#fff"/><path d="M98 165q8-7 16 0q-3 10-8 10t-8-10Z" fill="#14203a"/><path class="grin" d="M95 181q11 10 23-2" fill="none"/></g>
<path d="M76 258h24M112 258h24" stroke-width="12"/>
<rect x="128" y="195" width="36" height="26" rx="7" fill="url(#steel)"/><path d="M164 190h18v36h-18Z" fill="#d98a3f"/><path d="M170 190v36M176 190v36"/><path d="M182 194l14-8v44l-14-8Z" fill="url(#cap)"/><circle class="led" cx="146" cy="208" r="5" fill="#35e0c6"/><circle cx="133" cy="220" r="11" fill="url(#fur)"/>
<g class="bag"><path d="M45 218h24l-5 10q34 20 24 36q-8 10-31 8t-27-14q-4-16 20-30Z" fill="url(#sack)"/><path d="M48 229h18" stroke="#d93a2b" stroke-width="4"/><circle cx="56" cy="250" r="10" fill="url(#gold)"/></g>
</g></g>
<g class="on">${range(6).map(coin).join("")}<g class="zap" fill="none" stroke="#5ff5df" stroke-width="4"><path d="M204 192q14 16 0 32"/><path d="M216 180q24 28 0 56"/><path d="M228 169q34 40 0 78"/></g></g>
<g id="granny"><g class="breathe"><path d="M328 262q5-88 32-88t34 88q-33 9-66 0Z" fill="url(#gown)"/><path d="M346 184q14 14 28 0" fill="none" stroke="#f6f1e7" stroke-width="5"/><path d="M336 263h16M368 263h16" stroke-width="10"/>
<g class="head"><circle cx="360" cy="154" r="30" fill="url(#skin)"/><path d="M331 150q-6 14 6 22M390 150q6 14-6 22" fill="none" stroke="#e8e6e0" stroke-width="8"/>
<g class="eyes">${eye(348, 156, 8)}${eye(372, 156, 8)}</g>
<g fill="none"><circle cx="348" cy="156" r="11.5"/><circle cx="372" cy="156" r="11.5"/><path d="M359 155h2M337 140l18 7M383 140l-18 7M352 176q8-6 17 0"/></g>
<path d="M329 143q-2-44 36-40t26 40q-30-19-62 0Z" fill="url(#cap)"/><g class="pom"><path d="M376 110q26-10 24 20" fill="none" stroke="#d93a2b" stroke-width="9"/><circle cx="399" cy="134" r="8" fill="#f6f1e7"/></g></g></g>
<path d="M346 206q-18 14-26-8" fill="none" stroke="#8a5cc4" stroke-width="15"/></g>
<g class="rope" fill="none"><path d="M320 197L300-12H106" stroke="#14203a" stroke-width="8"/><path d="M320 197L300-12H106" stroke="#ff4438" stroke-width="4"/><path class="drop" d="M106-12V62" stroke="#ff4438" stroke-width="4"/></g>
<g id="hand2"><circle cx="320" cy="197" r="10" fill="url(#skin)"/></g>
<circle cx="300" cy="-10" r="11" fill="url(#steel)"/><circle cx="300" cy="-10" r="3" fill="#14203a"/>
<g id="cage"><g class="sway" fill="none"><circle cx="106" cy="68" r="9" stroke="#f2b632" stroke-width="5"/><path d="M36 108q70-66 140 0Z" fill="url(#steel)"/>
<path d="${range(7).map((i) => `M${40 + i * 22} 108V258`).join("")}" stroke="#14203a" stroke-width="9"/><path d="${range(7).map((i) => `M${40 + i * 22} 108V258`).join("")}" stroke="#a9b6da" stroke-width="4"/><path d="M34 108H178M34 258H178" stroke-width="9"/></g></g>
<g class="dust" fill="#f6f1e7" stroke="none">${[30, 55, 160, 185].map((x) => `<circle cx="${x}" cy="258" r="13"/>`).join("")}</g>
</g></svg>`;

const $ = (id) => document.getElementById(id);
const d = document.body.dataset;
$("stage").insertAdjacentHTML("afterbegin", scene);

const ready = (id) => !$(id).disabled && $(id).ariaDisabled !== "true";
async function until(test) {
  for (let i = 0; i < 600; i++) {
    if (test()) return;
    if (d.failed) throw new Error(d.failed);
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("timed out");
}
let choosing = false;
async function choose(mode) {
  if (choosing) return;
  choosing = true;
  const cta = $(mode === "bot" ? "mBot" : "mFriend");
  cta.setAttribute("aria-busy", "true");
  delete d.result;
  try {
    await until(() => ready("over") || ready("unseat"));
    if (ready("over")) $("over").click();
    if (mode === "bot") {
      await until(() => $("bot") && ready("bot"));
      $("notice").textContent = "Calling the thief…";
      $("bot").click();
      await until(() => $("notice").textContent.includes("bot is in"));
      d.mode = mode;
      $("start").click();
    } else {
      await until(() => ready("unseat"));
      $("unseat").click();
      d.mode = mode;
    }
  } catch {
    $("notice").textContent = d.failed ?? "That took too long. Reload and try again.";
  } finally {
    choosing = false;
    cta.removeAttribute("aria-busy");
  }
}
$("mBot").addEventListener("click", () => { d.pick = "1"; $("notice").textContent = "How good should the thief be?"; });
for (const b of document.querySelectorAll(".lv")) b.addEventListener("click", () => { d.level = b.dataset.level; delete d.pick; choose("bot"); });
$("mFriend").addEventListener("click", () => choose("friend"));
$("back").addEventListener("click", () => { d.mode = "menu"; delete d.result; $("notice").textContent = "Pick how to play."; });

// The sack swells and the count pops each time the loot goes up.
new MutationObserver(() => {
  const loot = Number($("loot").textContent) || 0;
  $("stage").style.setProperty("--bag", String(1 + Math.min(loot, 40) / 80));
  if (loot) $("loot").animate([{ transform: "scale(1.35)", color: "#e89a10" }, { transform: "scale(1)" }], 300);
}).observe($("loot"), { childList: true });

setInterval(() => {
  $("banner").textContent = d.result === "caught" ? "Caught!" : d.result === "escaped" ? "Got away!" : "";
  $("start").textContent = d.result ? "Play again" : "Start round";
}, 150);

// main.ts has set the role.
if (d.role === "thief") d.mode = "friend";
