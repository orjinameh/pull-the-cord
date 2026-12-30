import { engineAddress, type Flyby, openFlyby } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { GATEWAY } from "../../gateway.ts";
import { keysFor } from "../../lent.ts";
import { Trip } from "./trip.ts";
import { addBot } from "./bot.ts";
import "./ui.ts";

const $ = (id: string) => document.getElementById(id)!;
const say = (text: string) => { $("notice").textContent = text; };
/** Says why the game can't go on, and lets the menu stop waiting for it. */
const fail = (text: string) => { say(text); document.body.dataset.failed = text; };
/** The plain message, then what really failed, so that it can be traced. */
const why = (e: unknown) => `${whyNot(e)} (${String(e instanceof Error ? e.message : e).slice(0, 120)})`;

const contracts = await (await fetch("/app.json")).json();
// Only the session that `deploy.ts` made this page for, whatever answers at the gateway's address.
const flyby = await openFlyby(GATEWAY, { expect: contracts }).catch((e) => void console.warn(e));
const { owner, player } = await Promise.resolve(contracts.home).then(keysFor).catch((e) => {
  fail(why(e));
  throw e;
});
// What the page does without a session needs only to know where Stellar is.
const trip = new Trip(flyby ?? ({ status: contracts, wallet() {} } as unknown as Flyby), contracts, owner, player);
// Its events reach the page this way. It also says which block is the newest, so a call after a pause needs no trip to ask.
flyby?.follow({ contracts: [engineAddress(contracts.app)], take() {} });

const AT_HOME = "Pick how to play.";
const LENT = "Send the thief the link, then start a round.";
const SECONDS = 20;

function enable(ids: string[]) {
  for (const b of document.querySelectorAll<HTMLButtonElement>("button:not(#share):not(.ui)")) able(b, ids.includes(b.id));
}
const away = ["start", "home", "unseat", "bot"];
function on(id: string, doing: string, work: () => Promise<unknown>, next: string[]) {
  $(id).addEventListener("click", async () => {
    if ($(id).ariaDisabled === "true") return;
    enable([]);
    $(id).setAttribute("aria-busy", "true");
    delete document.body.dataset.failed;
    say(doing);
    try {
      await work();
      say(next === away ? (document.body.dataset.mode === "menu" ? "Pick how to play." : LENT) : next.length ? AT_HOME : "");
      enable(next);
    } catch (e) {
      fail(why(e));
      enable(id === "over" ? ["over", "home"] : away);
    } finally {
      $(id).removeAttribute("aria-busy");
    }
  });
}
const show = async () => { $("here").textContent = String(await trip.here()); };

// Calls go one at a time, in the order pressed.
let line: Promise<unknown> = Promise.resolve();
const queue = (work: () => Promise<unknown>) => {
  const done = line.then(work);
  line = done.catch(() => {});
  return done;
};
let live = false, clock = 0, reading = false;

const link = () => `${location.origin}${location.pathname}?table=${trip.delegation}`;
$("share").addEventListener("click", async () => {
  if (navigator.share) return navigator.share({ title: "Pull the Cord", url: link() }).catch(() => {});
  await navigator.clipboard.writeText(link()).then(() => say("Link copied."), () => say(link()));
});

// What the thief's phone does reaches this one by reading the round.
setInterval(async () => {
  if (reading || trip.delegation === undefined) return;
  $("invite").hidden = false;
  $("url").textContent = link();
  reading = true;
  try {
    const [seated, round] = await Promise.all([trip.seated(), trip.round()]);
    $("invite").hidden = false;
    $("url").textContent = link();
    $("seat").textContent = seated ? "The thief is in." : "Waiting for the thief.";
    $("loot").textContent = String(round?.loot ?? 0);
    if (live && !busy && round?.burned && round.ends === deadline) burnt();
    document.body.dataset.lives = String(round?.lives ?? 3);
    document.body.dataset.mag = live && round?.reaching ? "1" : "";
    $("hand").textContent = live && round?.reaching ? "MAGNET ON" : "";
  } catch (e) {
    console.warn(e);
    $("seat").textContent = why(e);
  } finally {
    reading = false;
  }
}, 250);

// Saves run one at a time, without holding up the next round.
let saving: Promise<void> | undefined, unsaved = false;
function save() {
  unsaved = true;
  saving ??= (async () => {
    while (unsaved) {
      unsaved = false;
      $("saved").textContent = "Saving…";
      try {
        $("there").textContent = String(await trip.commit());
        $("saved").textContent = "✓";
      } catch (e) {
        console.warn(e);
        $("saved").textContent = "Save failed: " + why(e);
      }
    }
    saving = undefined;
  })();
}

let busy = false, deadline = 0n;
function burnt() {
  live = false;
  delete document.body.dataset.live;
  document.body.dataset.result = "caught";
  clearInterval(clock);
  $("hand").textContent = "";
  say("The thief pressed too soon. The owner wins!");
  enable(away);
  save();
}
async function end(pulled: boolean) {
  if (!live || busy) return;
  busy = true;
  enable([]);
  if (pulled) $("pull").setAttribute("aria-busy", "true");
  const stop = () => {
    live = false;
    delete document.body.dataset.live;
    clearInterval(clock);
    $("hand").textContent = "";
  };
  try {
    await queue(() => trip.settle(pulled)).catch(async (e) => {
      // The thief or a try without an answer may have ended it already.
      if (!(await trip.round())?.over) throw e;
    });
    const r = await trip.round();
    if (r?.burned) return burnt();
    if (r && !r.over) {
      say(`Missed! Pulls left: ${r.lives}`);
      document.body.dataset.miss = "1";
      setTimeout(() => delete document.body.dataset.miss, 500);
      enable(["pull"]);
      return;
    }
    stop();
    save();
    document.body.dataset.result = r?.caught ? "caught" : "escaped";
    await show();
    say(r?.caught ? "Caught! The owner wins the round."
      : pulled ? `Out of pulls. The thief keeps ${r?.loot}.` : `Time. The thief keeps ${r?.loot}.`);
    enable(away);
  } catch (e) {
    say(why(e));
    // The round is still open, so the clock tries again, for up to a minute.
    if (Date.now() < Number(deadline) + 60_000) return enable(Date.now() < Number(deadline) ? ["pull"] : []);
    stop();
    enable(away);
  } finally {
    busy = false;
    $("pull").removeAttribute("aria-busy");
  }
}

$("start").addEventListener("click", async () => {
  if ($("start").ariaDisabled === "true") return;
  enable([]);
  $("start").setAttribute("aria-busy", "true");
  try {
    if (!(await trip.seated())) {
      say("The thief hasn't joined yet. Send the link first.");
      return enable(away);
    }
    const ends = Date.now() + SECONDS * 1000;
    deadline = BigInt(ends);
    await queue(() => trip.start(deadline));
    $("loot").textContent = "0";
    live = true;
    document.body.dataset.live = "1";
    delete document.body.dataset.result;
    const tick = () => {
      const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
      $("time").textContent = String(left);
      if (left <= 0) end(false);
    };
    tick();
    clock = setInterval(tick, 250);
    say("You have 3 pulls. Pull while the magnet is on.");
    enable(["pull"]);
  } catch (e) {
    say(why(e));
    enable(away);
  } finally {
    $("start").removeAttribute("aria-busy");
  }
});

// pointerdown, so it counts the moment the finger lands.
$("pull").addEventListener("pointerdown", () => { if ($("pull").ariaDisabled !== "true") end(true); });

on("over", "Setting up. Stellar takes about 10 seconds.", async () => {
  if (!(await trip.resume().catch(console.warn))) {
    await trip.prepare();
    await trip.handOver();
  }
  await show();
}, away);
on("unseat", "Freeing the thief's seat", () => queue(trip.unseat), away);
on("home", "Closing the game", async () => {
  await saving;
  $("there").textContent = String(await trip.bringHome());
  $("saved").textContent = "";
  document.body.dataset.mode = "menu";
  delete document.body.dataset.result;
  $("here").textContent = "–";
  trip.delegation = undefined;
  $("invite").hidden = true;
}, flyby ? ["over"] : []);

addBot(trip, queue, say, fail);
say("Looking for your game");
try {
  const { away: isLent, asked } = await trip.loan();
  // An account that is new has none.
  await trip.there().then((count) => { $("there").textContent = String(count); }, console.warn);
  if (flyby && isLent && !asked && await trip.resume().catch(console.warn)) {
    // A reload in the middle of a round left it open. The thief keeps the loot.
    if ((await trip.round())?.over === false) await trip.settle(false).then(save, console.warn);
    await show();
    say("Pick how to play.");
    enable(away);
  } else if (isLent) {
    fail(`${flyby ? "The session doesn't have your game ready" : "Can't reach the session"}. Bring your game home, which takes about an hour if the session doesn't answer.`);
    enable(["home"]);
  } else if (flyby) {
    say(AT_HOME);
    enable(["over"]);
  } else fail("Can't reach the session. Start it, then reload the page.");
} catch (e) {
  fail(why(e));
  enable(["home"]);
}
