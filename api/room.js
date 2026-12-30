import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { groupFrames, defaultGreeting } from "../frame-catalog.js";

function check(
  ok,
  message = "Check your settings and try again.",
  status = 400,
) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
function clean(value, limit) {
  check(typeof value === "string" && value.length <= limit);
  return value.trim();
}
function integer(value, min, max) {
  check(Number.isInteger(value) && value >= min && value <= max);
  return value;
}
function design(data) {
  check(typeof data?.color === "string" && /^#[0-9a-f]{6}$/i.test(data.color));
  const theme = integer(data.theme, 0, groupFrames.length - 1);
  return {
    title: clean(data.title, 36) || defaultGreeting(groupFrames[theme]),
    note: clean(data.note, 55),
    theme,
    color: data.color,
    columns: integer(data.columns, 0, 5),
    names: !!data.names,
    decor: !!data.decor,
  };
}
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/;
const member = (name = "") => ({
  name,
  key: randomUUID(),
  reserved: !!name,
  place: null,
  photos: [],
});
function create(data) {
  check(Array.isArray(data.people));
  integer(data.people.length, 2, 10);
  return {
    host: randomUUID(),
    join: randomUUID(),
    design: design(data.design),
    poses: integer(data.poses, 1, 3),
    people: data.people.map((name) => member(clean(name, 22))),
  };
}
function access(room, key) {
  if (room.host === key) return { role: "host" };
  if (room.join === key) return { role: "join" };
  const who = room.people.findIndex((p) => p.key === key);
  check(who >= 0, "This invitation is no longer active.", 403);
  return { role: "peer", who };
}
function view(id, room, revision, key) {
  const auth = access(room, key);
  const host = auth.role === "host";
  return {
    id,
    revision,
    ...auth,
    design: room.design,
    poses: room.poses,
    ...(host ? { join: room.join } : {}),
    people: room.people.map(({ name, place, photos, reserved, key }) => ({
      name: auth.role === "join" ? "" : name,
      place,
      reserved,
      photos: auth.role === "join" ? [] : photos,
      ...(host ? { key } : {}),
    })),
  };
}
function placeMember(room, person, place) {
  integer(place, 0, room.people.length - 1);
  check(
    !room.people.some((p) => p !== person && p.place === place),
    "Someone just took that spot. Pick another open one.",
    409,
  );
  person.place = place;
}
function update(room, data) {
  const { role, who } = access(room, data.key);
  if (role === "host") {
    if (data.action === "edit") room.design = design(data.design);
    else {
      const i = integer(data.index, 0, room.people.length - 1);
      check(
        data.expected === room.people[i].key,
        "This invite changed. Check the list and try again.",
        409,
      );
      if (data.action === "reserve") room.people[i].reserved = true;
      else if (data.action === "reset") room.people[i] = member();
      else check(false);
    }
    return data.key;
  }
  if (role === "join") {
    check(
      data.action === "join" &&
        typeof data.personal === "string" &&
        uuid.test(data.personal),
    );
    // Reuse a browser-generated key when a request is retried after a lost response.
    if (room.people.some((p) => p.key === data.personal)) return data.personal;
    check(data.personal !== room.join && data.personal !== room.host);
    const open = room.people.find((p) => !p.reserved && p.place === null);
    check(
      open,
      "All places are claimed or reserved. Ask the host for your personal link.",
      409,
    );
    open.key = data.personal;
    open.name = clean(data.name, 22);
    check(open.name, "Enter a name to join.");
    open.reserved = true;
    placeMember(room, open, data.place);
    return open.key;
  }
  const me = room.people[who];
  if (data.action === "place") {
    const name = clean(data.name, 22);
    check(name, "Enter your name first.");
    placeMember(room, me, data.place);
    me.name = name;
    me.reserved = true;
  } else if (data.action === "photo") {
    check(me.place !== null, "Pick a spot first.");
    const index = integer(data.index, 0, room.poses - 1);
    const photo = data.photo;
    check(
      typeof photo === "string" &&
        photo.length <= 115000 &&
        /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(photo),
      "Choose a smaller JPEG image.",
    );
    me.photos[index] = photo;
  } else if (data.action === "release") {
    me.place = null;
    me.photos = [];
  } else check(false);
  return data.key;
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  try {
    check(
      req.method === "POST" &&
        req.headers["content-type"]?.startsWith("application/json"),
      "Send a JSON request.",
      405,
    );
    const sql = neon(process.env.BOOTH_DATABASE_URL);
    const data = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    check(data && typeof data === "object");
    if (data.action === "create") {
      const room = create(data),
        id = randomUUID();
      await sql`INSERT INTO booth_rooms (id,room) VALUES (${id},${JSON.stringify(room)}::jsonb)`;
      return res.json({ ...view(id, room, 1, room.host), key: room.host });
    }
    const { id, key, action } = data;
    check(uuid.test(id) && uuid.test(key), "Invalid invitation.", 400);
    // A versioned compare-and-swap serializes simultaneous claims, moves and uploads.
    for (let attempt = 0; attempt < 6; attempt++) {
      const version =
        action === "read" && Number.isInteger(data.revision)
          ? data.revision
          : 0;
      const [row] =
        await sql`SELECT revision, CASE WHEN revision <> ${version} THEN room END AS room
        FROM booth_rooms WHERE id=${id} AND (room->>'host'=${key} OR room->>'join'=${key}
        OR room->'people' @> jsonb_build_array(jsonb_build_object('key',${key}::text)))`;
      check(row, "This booth or invitation is no longer available.", 404);
      const { room, revision } = row;
      if (!room) return res.json({ unchanged: true });
      if (action === "read") return res.json(view(id, room, revision, key));
      if (action === "delete") {
        check(key === room.host, "Host access required.", 403);
        await sql`DELETE FROM booth_rooms WHERE id=${id}`;
        return res.json({ deleted: true });
      }
      const resultKey = update(room, data);
      const saved =
        await sql`UPDATE booth_rooms SET room=${JSON.stringify(room)}::jsonb, revision=revision+1
        WHERE id=${id} AND revision=${revision} RETURNING revision`;
      if (saved.length)
        return res.json(view(id, room, revision + 1, resultKey));
    }
    check(false, "The booth is busy. Please try again.", 409);
  } catch (error) {
    const expected = error.status >= 400 && error.status < 500;
    res.status(expected ? error.status : 500).json({
      error: expected
        ? error.message
        : "Couldn’t reach the booth. Please try again.",
    });
  }
}
