import "./ui.ts";
// The thief's phone: its own key, and only the calls a thief may make.

import { engineAddress, gas, openFlyby, run } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { GATEWAY } from "../../gateway.ts";
import { fund } from "../../storage.ts";
import { Counter } from "./pullthecord.ts";

const { join, grab, letGo, round, burn } = Counter.v0_1;
const $ = (id: string) => document.getElementById(id)!;
const say = (text: string) => { $("notice").textContent = text; };
const button = $("thief") as HTMLButtonElement;

/** Kept, so that a reload finds the same seat. */
function keyFor(app: string) {
  const at = `thief-key ${app}`;
  try {
    const kept = localStorage.getItem(at);
    if (kept) return Uint8Array.from(JSON.parse(kept) as number[]);
    const made = crypto.getRandomValues(new Uint8Array(32));
    localStorage.setItem(at, JSON.stringify([...made]));
    return made;
  } catch {
    return crypto.getRandomValues(new Uint8Array(32));
  }
}

async function play() {
  const contracts = await (await fetch("/app.json")).json();
  const flyby = await openFlyby(GATEWAY, { expect: contracts });
  const app = engineAddress(contracts.app);
  const which = { delegation: BigInt(new URLSearchParams(location.search).get("table")!) };
  const player = flyby.wallet(keyFor(contracts.app));
  flyby.follow({ contracts: [app], take() {} });
  const read = async () => (await round.view({ client: flyby.client, address: app, args: which })).value;

  // Calls go one at a time, in the order pressed.
  let line: Promise<unknown> = Promise.resolve();
  const call = (method: typeof grab) => {
    const done = line.then(() => run(player, method.invocation(app, gas(), which)));
    line = done.catch(() => {});
    return done;
  };

  say("Taking your seat");
  button.setAttribute("aria-busy", "true");
  await fund(flyby, player.account.address);
  await call(join);
  button.removeAttribute("aria-busy");
  say("You're in. Wait for the owner to start.");

  let held = false, live = false, reading = false, number: bigint | undefined, ends = 0;
  setInterval(async () => {
    if (reading) return;
    reading = true;
    try {
      const now = await read();
      if (!now) return;
      if (!now.over && now.number !== number) {
        number = now.number;
        ends = Number(now.ends);
        say("Go! Hold to run the magnet.");
      } else if (live && now.over) {
        say(now.caught ? now.burned ? "Too soon! You lose the bag." : "Caught! You lose the bag." : `You got away with ${now.loot}.`);
      }
      live = !now.over;
      if (!live) held = false;
      able(button, live);
      const d = document.body.dataset;
      d.live = live ? "1" : "";
      d.lives = String(now.lives);
      d.mag = live && (held || now.reaching) ? "1" : "";
      d.result = live ? "" : now.caught ? "caught" : "escaped";
      $("loot").textContent = String(now.loot);
      $("time").textContent = String(live ? Math.max(0, Math.ceil((ends - Date.now()) / 1000)) : 0);
    } catch (e) {
      console.warn(e);
    } finally {
      reading = false;
    }
  }, 250);

  const SUSTAIN = 2000;
  let off: ReturnType<typeof setTimeout> | undefined, press = 0, hotUntil = 0, hotRound: bigint | undefined;
  const label = button.textContent;
  button.addEventListener("pointerdown", async (e) => {
    if (!live || held) return;
    clearTimeout(off);
    button.textContent = label;
    if (hotRound === number && Date.now() < hotUntil) {
      hotUntil = 0;
      await call(burn).catch(console.warn);
      return;
    }
    button.setPointerCapture(e.pointerId);
    held = true;
    const mine = ++press;
    try {
      while (live && held && mine === press) {
        await call(grab);
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch (err) {
      // The owner's pull may have ended the round first.
      if (!(await read())?.over) say(whyNot(err));
    }
  });
  const release = () => {
    if (!held) return;
    held = false;
    hotUntil = Date.now() + SUSTAIN;
    hotRound = number;
    button.textContent = "HOT! Don't press";
    off = setTimeout(() => {
      button.textContent = label;
      if (live) call(letGo).catch(console.warn);
    }, SUSTAIN);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
}

play().catch((e) => (button.removeAttribute("aria-busy"), say(`${whyNot(e)} If the seat is taken, ask the owner to press New thief, then reload.`)));
