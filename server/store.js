import fs from "node:fs";
import path from "node:path";

const file = path.resolve("data/inquiries.json");

export function saveInquiry(body = {}) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    const error = new Error("Name, email, and message are required.");
    error.status = 400;
    throw error;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error("Enter a valid email address.");
    error.status = 400;
    throw error;
  }

  const entry = {
    name,
    email,
    company: String(body.company || "").trim(),
    topic: String(body.topic || "General").trim(),
    message,
    receivedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(file), { recursive: true });
  const previous = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
  previous.push(entry);
  fs.writeFileSync(file, JSON.stringify(previous, null, 2));
  return { ok: true };
}
