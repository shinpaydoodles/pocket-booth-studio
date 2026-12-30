import { renderPrint, sprite } from "./christmas.js";
import { groupFrames, defaultGreeting } from "./frame-catalog.js";
import { emblem } from "./illustrations.js";
import { setupCamera } from "./portrait.js";
import { printTray } from "./effects.js";
import { afterDownload } from "./share.js";

const $ = (id) => document.getElementById(id);
const make = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
const button = (text, click) => {
  const el = make("button", text);
  el.type = "button";
  el.onclick = click;
  return el;
};
const url = (id, key) =>
  location.origin + location.pathname + "#" + id + "." + key;
function saved(name, fallback = "") {
  try {
    return localStorage.getItem(name) || fallback;
  } catch {
    return fallback;
  }
}
function keep(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch {}
}
let room,
  key,
  pose = 0,
  selected = null,
  editing = false,
  theme = 0,
  rendering = 0,
  working = false,
  refreshing = false;
let noticeTimer;
function say(message) {
  clearTimeout(noticeTimer);
  $("notice").textContent = message;
  $("notice").hidden = false;
  noticeTimer = setTimeout(() => ($("notice").hidden = true), 4800);
}
function popup(title, ...content) {
  $("popupTitle").textContent = title;
  $("dialogBody").replaceChildren(...content);
  if (!$("popup").open) $("popup").showModal();
}
$("dismiss").onclick = () => $("popup").close();
async function copy(link) {
  try {
    await navigator.clipboard.writeText(link);
    say("Link copied!");
  } catch {
    const input = make("input", "");
    input.value = link;
    input.readOnly = true;
    popup("Copy link", input);
    input.select();
  }
}
function historyList() {
  try {
    return JSON.parse(saved("booth-list", "[]"));
  } catch {
    return [];
  }
}
function remember() {
  const entry = {
    title: room.design.title,
    role: room.role,
    url: url(room.id, key),
  };
  keep(
    "booth-list",
    JSON.stringify(
      [entry, ...historyList().filter((r) => r.url !== entry.url)].slice(0, 40),
    ),
  );
  if (room.role === "peer") keep("personal-" + room.id, key);
}
$("recent").onclick = () => {
  const links = historyList().map((entry) => {
    const a = make(
      "a",
      entry.title + " · " + (entry.role === "host" ? "Host" : "Participant"),
    );
    a.href = entry.url;
    return a;
  });
  popup(
    "My booths",
    ...(links.length
      ? links
      : [make("p", "Booths you create or join appear here on this browser.")]),
  );
};
window.addEventListener("hashchange", () => location.reload());

async function request(payload) {
  const response = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(result.error), { status: response.status });
  return result;
}
async function change(action, options = {}) {
  if (working) return false;
  working = true;
  $("custom").inert = true;
  $("manage").inert = true;
  $("guest").inert = true;
  try {
    const result = await request({ id: room?.id, key, action, ...options });
    if (result.deleted) {
      keep(
        "booth-list",
        JSON.stringify(
          historyList().filter((entry) => !entry.url.includes(room.id)),
        ),
      );
      location.replace("group.html");
      return true;
    }
    if (action === "join" || action === "create") {
      key = action === "join" ? options.personal : result.key;
      history.replaceState(null, "", url(result.id, key));
    }
    if (["place", "release", "join"].includes(action)) selected = null;
    if (["edit", "create"].includes(action)) editing = false;
    room = result;
    if (["join", "create", "edit"].includes(action)) remember();
    show();
    return true;
  } catch (error) {
    say(error.message);
    if (error.status === 409) {
      selected = null;
      await refresh(true);
    }
    return false;
  } finally {
    working = false;
    $("custom").inert = false;
    $("manage").inert = false;
    $("guest").inert = false;
  }
}
function readDesign() {
  return {
    theme,
    color: $("color").value,
    title: $("title").value.trim() || defaultGreeting(groupFrames[theme]),
    note: $("note").value.trim(),
    columns: +$("columns").value,
    names: $("showNames").checked,
    decor: $("decor").checked,
  };
}
function sample() {
  return {
    design: readDesign(),
    poses: room?.poses || +$("poses").value,
    people:
      room?.people ||
      Array.from({ length: +$("size").value }, () => ({
        place: null,
        photos: [],
      })),
  };
}
let automaticGreeting = true;
$("title").oninput = () => {
  automaticGreeting = false;
};
for (const name of new Set(groupFrames.map((f) => f.collection)))
  $("collection").add(new Option(name, name));
function chooseTheme(index) {
  const next = groupFrames[index];
  if (automaticGreeting) $("title").value = defaultGreeting(next);
  theme = index;
  $("color").value = next.paper;
  markThemes();
  preview();
}
$("collection").onchange = () =>
  chooseTheme(
    groupFrames.findIndex((f) => f.collection === $("collection").value),
  );
function markThemes() {
  const current = groupFrames[theme].collection;
  $("collection").value = current;
  const box = $("themes");
  if (box.dataset.collection !== current) {
    box.dataset.collection = current;
    box.replaceChildren();
    groupFrames.forEach((frame, i) => {
      if (frame.collection !== current) return;
      const b = button(frame.name, () => chooseTheme(i));
      b.dataset.index = i;
      const swatch = make("canvas", "");
      swatch.width = swatch.height = 48;
      swatch.style.background = frame.paper;
      swatch.setAttribute("aria-hidden", "true");
      const ctx = swatch.getContext("2d");
      if (frame.trim) emblem(ctx, frame, 24, 24, 40);
      else
        sprite(ctx, frame.motif, 6, 4, 5, [
          frame.accent,
          "#5bad79",
          frame.gold,
          "#644336",
          "#fff5df",
        ]);
      b.prepend(swatch);
      box.append(b);
    });
  }
  for (const b of box.children)
    b.setAttribute("aria-pressed", String(+b.dataset.index === theme));
}
for (let i = 2; i <= 10; i++) $("size").add(new Option(i + " people", i));
$("size").value = 6;
function names() {
  const existing = [...$("names").children].map((el) => el.value);
  $("names").replaceChildren();
  for (let i = 0; i < +$("size").value; i++) {
    const input = make("input", "");
    input.placeholder = "Guest " + (i + 1);
    input.maxLength = 22;
    input.value = existing[i] || "";
    input.setAttribute("aria-label", input.placeholder);
    $("names").append(input);
  }
}
names();
$("nameBtn").onclick = () => {
  const block = $("inviteNames");
  block.hidden = false;
  popup(
    "Personal invites",
    block,
    button("Done", () => $("popup").close()),
  );
  $("popup").addEventListener(
    "close",
    () => {
      block.hidden = true;
      $("groupSize").append(block);
    },
    { once: true },
  );
};
markThemes();
$("size").onchange = names;
$("custom").oninput = (event) => {
  if (event.target !== $("collection")) preview();
};
$("custom").onsubmit = (event) => {
  event.preventDefault();
  if (room) change("edit", { design: readDesign() });
  else
    change("create", {
      people: [...$("names").children].map((el) => el.value),
      poses: +$("poses").value,
      design: readDesign(),
    });
};
$("change").onclick = () => {
  if (working) return;
  editing = !editing;
  const d = room.design;
  theme = d.theme;
  automaticGreeting = false;
  markThemes();
  for (const prop of ["color", "columns", "title", "note"])
    $(prop).value = d[prop];
  $("decor").checked = d.decor;
  $("showNames").checked = d.names;
  show();
  document.querySelector(".inside").scrollTop = 0;
};
function fit() {
  const canvas = $("card"),
    area = document.querySelector(".backdrop");
  const scale = Math.min(
    (area.clientWidth - 34) / canvas.width,
    (area.clientHeight - 32) / canvas.height,
  );
  $("paper").style.width = canvas.width * scale + "px";
  $("paper").style.height = canvas.height * scale + "px";
}
new ResizeObserver(fit).observe(document.querySelector(".backdrop"));
const me = () => room?.people[room.who];
const occupant = (i) => room?.people.find((p) => p.place === i);
function choose(i) {
  if (working || (room.role === "join" && room.people.every((p) => p.reserved)))
    return;
  if (occupant(i) && occupant(i) !== me()) return;
  selected = i;
  if (me()?.place != null) editingSpot = true;
  guestControls();
  highlight();
}
function highlight() {
  [...$("targets").children].forEach((b, i) =>
    b.classList.toggle("active", i === (selected ?? me()?.place)),
  );
}
function filled(state) {
  return state.people.reduce(
    (sum, p) => sum + p.photos.filter(Boolean).length,
    0,
  );
}
async function preview() {
  const current = ++rendering,
    state = editing || !room ? sample() : room;
  if (pose >= state.poses) pose = 0;
  const total = state.people.length * state.poses,
    count = filled(state);
  $("progress").textContent = !room
    ? "Live preview"
    : room.role === "join"
      ? "Choose your spot"
      : count + " / " + total + " photos";
  $("caption").textContent = !room
    ? state.people.length +
      " people · " +
      state.poses +
      " " +
      (state.poses === 1 ? "pose" : "poses")
    : room.role === "join"
      ? "Photos appear once you join."
      : count === total
        ? "Your print is ready!"
        : "Updates as friends join";
  $("download").hidden = !count || editing;
  $("download").textContent =
    count === total ? "Download PNG ↓" : "Save draft ↓";
  $("rounds").replaceChildren();
  if (state.poses > 1)
    for (let i = 0; i < state.poses; i++) {
      const b = button("Pose " + (i + 1), () => {
        if (working) return;
        portrait.nextPose();
        pose = i;
        preview();
        if (room?.role === "peer") guestControls();
      });
      b.setAttribute("aria-pressed", String(i === pose));
      $("rounds").append(b);
    }
  const { canvas, targets } = await renderPrint(state, [pose], true);
  if (rendering !== current) return;
  canvas.id = "card";
  canvas.setAttribute("aria-label", state.design.title + " group print");
  $("card").replaceWith(canvas);
  fit();
  $("targets").replaceChildren();
  if (room && room.role !== "host") {
    targets.forEach((rect, i) => {
      const b = button("", () => choose(i));
      b.setAttribute("aria-label", "Choose spot " + (i + 1));
      b.disabled =
        (!!occupant(i) && occupant(i) !== me()) ||
        (room.role === "join" && room.people.every((p) => p.reserved));
      for (const [k, v] of Object.entries(rect)) b.style[k] = v + "%";
      $("targets").append(b);
    });
    highlight();
  }
}
$("download").onclick = async () => {
  const { canvas } = await renderPrint(
    room,
    Array.from({ length: room.poses }, (_, i) => i),
  );
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return say("Couldn’t prepare your print. Please try again.");
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  img.alt = "Combined group print";
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(img.src);
    return say("Couldn’t open your print. Please try again.");
  }
  const tray = printTray(img, true);
  const link = make("a", "Save PNG ↓");
  const festive = groupFrames[room.design.theme].collection === "Christmas";
  link.download = festive
    ? "pocket-booth-christmas.png"
    : "pocket-booth-group.png";
  link.href = img.src;
  link.onclick = () => afterDownload(tray, blob, link.download, img.src);
  popup(festive ? "Your Christmas print" : "Your group print", tray, link);
  $("popup").addEventListener("close", () => URL.revokeObjectURL(img.src), {
    once: true,
  });
  link.click();
};
$("invite").onclick = () => copy(url(room.id, room.join));
$("hostLink").onclick = () => copy(url(room.id, key));
$("remove").onclick = () => {
  if (confirm("Delete this booth, all shared photos and all invitations?"))
    change("delete");
};
let memberPage = 0;
function manage() {
  const perPage = innerHeight < 700 ? 3 : 4;
  const pages = Math.ceil(room.people.length / perPage);
  memberPage = Math.min(memberPage, pages - 1);
  $("memberPages").replaceChildren();
  if (pages > 1)
    for (let i = 0; i < pages; i++) {
      const b = button(
        i * perPage + 1 + "–" + Math.min(room.people.length, (i + 1) * perPage),
        () => {
          memberPage = i;
          manage();
        },
      );
      b.setAttribute("aria-pressed", String(memberPage === i));
      $("memberPages").append(b);
    }
  $("members").replaceChildren();
  room.people.forEach((person, i) => {
    if (Math.floor(i / perPage) !== memberPage) return;
    const row = make("div", "");
    row.className = "member";
    const info = make("div", person.name || "Guest " + (i + 1));
    info.append(
      make(
        "small",
        person.place === null
          ? person.reserved
            ? "Reserved"
            : "Open"
          : "Spot " +
              (person.place + 1) +
              " · " +
              person.photos.filter(Boolean).length +
              "/" +
              room.poses +
              " photos",
      ),
    );
    const link = async (open) => {
      if (
        !person.reserved &&
        !(await change("reserve", { index: i, expected: person.key }))
      )
        return;
      const target = url(room.id, room.people[i].key);
      if (open) location.href = target;
      else await copy(target);
    };
    row.append(
      info,
      button("Copy link", () => link(false)),
      button("Open", () => link(true)),
    );
    if (person.reserved)
      row.append(
        button("Reset", () => {
          if (confirm("Clear this guest’s photos and revoke their link?"))
            change("reset", { index: i, expected: person.key });
        }),
      );
    $("members").append(row);
  });
}
let editingSpot = false;
$("editSpot").onclick = () => {
  editingSpot = !editingSpot;
  selected = null;
  $("nickname").value = me().name;
  guestControls();
  highlight();
};
function guestControls() {
  const full = room.role === "join" && room.people.every((p) => p.reserved);
  const person = me(),
    placed = person?.place != null;
  if (selected !== null && occupant(selected) && occupant(selected) !== person)
    selected = null;
  $("prompt").textContent = placed
    ? "Your spot is " + (person.place + 1) + " · Pose " + (pose + 1)
    : "Pick an open spot";
  $("places").replaceChildren();
  room.people.forEach((_, i) => {
    const at = occupant(i),
      taken = !!at && at !== person;
    const b = button(String(i + 1) + (taken ? " ×" : ""), () => choose(i));
    b.disabled = taken || full;
    b.setAttribute("aria-label", "Spot " + (i + 1) + (taken ? ", taken" : ""));
    b.setAttribute("aria-pressed", String(i === (selected ?? person?.place)));
    $("places").append(b);
  });
  $("identity").hidden = placed && !editingSpot;
  $("consent").hidden = placed;
  $("editSpot").hidden = !placed;
  $("editSpot").textContent = editingSpot
    ? "Back to photos"
    : "Spot " + (person?.place + 1) + " · Change name or spot";
  if (!placed || editingSpot) portrait.stopPreview();
  $("camera").hidden = !placed || editingSpot;
  $("claim").textContent = placed
    ? "Save name & spot"
    : room.role === "join"
      ? "Join booth"
      : "Claim spot";
  $("claim").disabled = full || (selected === null && !placed);
  $("claim").hidden =
    placed &&
    (selected === null || selected === person.place) &&
    $("nickname").value === person.name;
  $("empty").textContent = person?.photos[pose]
    ? "Photo added · Replace it?"
    : "Pose " + (pose + 1) + " · Your photo";
  if (full)
    $("prompt").textContent =
      "Every place is reserved. Use your personal link.";
}
$("nickname").oninput = guestControls;
const pendingKey = crypto.randomUUID();
$("claim").onclick = async () => {
  const name = $("nickname").value.trim();
  if (!name) {
    $("nickname").focus();
    say("Enter your name first.");
    return;
  }
  const place = selected ?? me()?.place;
  const ok =
    room.role === "join"
      ? await change("join", { name, place, personal: pendingKey })
      : await change("place", { name, place });
  if (ok) {
    editingSpot = false;
    guestControls();
    say("Spot saved! Keep your personal link to return.");
    $("camera").scrollIntoView({ block: "nearest" });
  }
};
$("release").onclick = async () => {
  if (
    confirm(
      "Remove your photos and free this spot? Your personal link stays valid.",
    )
  ) {
    portrait.reset();
    editingSpot = false;
    await change("release");
  }
};
$("personal").onclick = () => copy(url(room.id, key));
const portrait = setupCamera(say, async (photo) => {
  const index = pose;
  if (await change("photo", { index, photo })) {
    say("Photo added to the group print!");
    const next = Array.from({ length: room.poses }, (_, i) => i).find(
      (i) => !me().photos[i],
    );
    if (next !== undefined) {
      pose = next;
      portrait.nextPose();
    } else portrait.reset();
    show();
  }
});
function show() {
  const host = room?.role === "host",
    custom = !room || editing;
  $("new").hidden = !room;
  $("change").hidden = !host;
  $("change").textContent = editing ? "Cancel" : "Customize";
  $("groupSize").hidden = !!room;
  $("custom").hidden = !custom;
  $("manage").hidden = !host || editing;
  $("guest").hidden = custom || host;
  $("privacy").hidden = !!room;
  $("submit").textContent = room ? "Save design" : "Create booth";
  $("panelTitle").textContent = custom
    ? "Customize booth"
    : host
      ? "Invite friends"
      : room.role === "join"
        ? "Join the booth"
        : "Your photos";
  if (room)
    $("subtitle").textContent =
      room.design.title + " · " + room.people.length + " people";
  if (host && !editing) manage();
  if (room && !host) guestControls();
  preview();
}
async function refresh(force = false) {
  if (!room || (!force && (working || refreshing || document.hidden))) return;
  refreshing = true;
  try {
    const result = await request({
      action: "read",
      id: room.id,
      key,
      revision: room.revision,
    });
    if (
      !result.unchanged &&
      result.revision > room.revision &&
      (!working || force)
    ) {
      room = result;
      show();
    }
  } catch (e) {
    if (e.status === 404) unavailable(e.message);
    else if (!document.hidden) say("Reconnecting to the booth…");
  } finally {
    refreshing = false;
  }
}
function unavailable(message) {
  portrait.reset();
  room = null;
  $("panelTitle").textContent = "Booth unavailable";
  $("subtitle").textContent = message;
  const retry = button("Try again", () => location.reload());
  document.querySelector(".inside").replaceChildren(make("p", message), retry);
  $("new").hidden = false;
  $("change").hidden = true;
  $("download").hidden = true;
  $("targets").replaceChildren();
  $("card").width = 1;
}
async function start() {
  await document.fonts.ready;
  if (!location.hash) {
    show();
    return;
  }
  const [id, token] = location.hash.slice(1).split(".");
  key = token;
  try {
    room = await request({ action: "read", id, key });
    if (room.role === "join") {
      const previous = saved("personal-" + id);
      if (previous) {
        try {
          const mine = await request({ action: "read", id, key: previous });
          if (mine.role === "peer") {
            room = mine;
            key = previous;
            history.replaceState(null, "", url(id, key));
          }
        } catch {}
      }
    }
    if (room.role !== "join") remember();
    $("nickname").value = me()?.name || "";
    show();
  } catch (error) {
    unavailable(error.message);
  }
}
start().then(() => {
  setInterval(() => refresh(), 5000);
  document.addEventListener("visibilitychange", () => refresh());
});
