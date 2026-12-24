import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import QRCode from "qrcode";

const isKey = (value) =>
  typeof value === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);

function validVideo(sdp) {
  return (
    typeof sdp === "string" &&
    sdp.length <= 64000 &&
    sdp.startsWith("v=0") &&
    /^m=video /m.test(sdp) &&
    !/^m=audio /m.test(sdp)
  );
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).json({ error: "Send a JSON request." });
  const { action, key, sdp } = req.body || {};
  const gone = () =>
    res
      .status(410)
      .json({
        error:
          "This code has expired or was used. Open a new QR code on the booth.",
      });
  try {
    const sql = neon(process.env.BOOTH_DATABASE_URL);
    if (action === "create" && validVideo(sdp)) {
      const receiver = randomUUID(),
        sender = randomUUID();
      const protocol =
        req.headers["x-forwarded-proto"] === "http" ? "http" : "https";
      const url = new URL(
        "/phone.html#" + sender,
        protocol + "://" + req.headers.host,
      );
      const qr = await QRCode.toDataURL(url.href, {
        width: 420,
        margin: 4,
        errorCorrectionLevel: "M",
      });
      await sql.transaction([
        sql`DELETE FROM camera_pairs WHERE expires_at <= now()`,
        sql`INSERT INTO camera_pairs(receiver,sender,offer) VALUES (${receiver},${sender},${sdp})`,
      ]);
      return res.json({ receiver, qr, link: url.href });
    }
    if (!isKey(key)) return gone();
    if (action === "offer") {
      const [row] =
        await sql`SELECT offer FROM camera_pairs WHERE sender=${key} AND expires_at>now() AND answer IS NULL`;
      return row ? res.json(row) : gone();
    }
    if (action === "answer" && validVideo(sdp)) {
      const [row] =
        await sql`UPDATE camera_pairs SET answer=${sdp} WHERE sender=${key}
        AND expires_at>now() AND answer IS NULL RETURNING true AS accepted`;
      return row ? res.json(row) : gone();
    }
    if (action === "wait") {
      const [row] =
        await sql`SELECT answer FROM camera_pairs WHERE receiver=${key} AND expires_at>now()`;
      return row ? res.json(row) : gone();
    }
    if (action === "close") {
      await sql`DELETE FROM camera_pairs WHERE receiver=${key}`;
      return res.json({ closed: true });
    }
    return res.status(400).json({ error: "Invalid camera request." });
  } catch {
    return res
      .status(503)
      .json({
        error: "Pairing is unavailable. Check your connection and try again.",
      });
  }
}
