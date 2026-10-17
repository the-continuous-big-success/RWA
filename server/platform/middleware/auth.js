import jwt from "jsonwebtoken";
import { roleSchema } from "../shared/domain.js";

const secret = process.env.JWT_SECRET ?? "dev-secret";

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return void res.status(401).json({ error: "Missing bearer token" });
  try {
    const decoded = jwt.verify(header.replace("Bearer ", ""), secret);
    roleSchema.parse(decoded.role);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return void res.status(401).json({ error: "Unauthenticated" });
    if (!roles.includes(req.user.role)) return void res.status(403).json({ error: "Forbidden" });
    next();
  };
}
