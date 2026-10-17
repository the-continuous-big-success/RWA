import { randomUUID } from "node:crypto";
import { memoryStore } from "../store/memoryStore.js";

export function emitAuditEvent(input) {
  const event = { ...input, id: randomUUID(), occurredAt: new Date().toISOString() };
  memoryStore.auditEvents.push(event);
  return event;
}
