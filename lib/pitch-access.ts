import "server-only";
import { timingSafeEqual } from "crypto";

export type PitchAudience = "sponsors" | "dispensary";

const ENV_KEYS: Record<PitchAudience, string> = {
  sponsors: "PITCH_SPONSORS_TOKEN",
  dispensary: "PITCH_DISPENSARY_TOKEN"
};

// Optional per-recipient links: "label:token,label:token" (for example "sol-flower:abc...,trulieve:def...").
const RECIPIENT_ENV_KEYS: Record<PitchAudience, string> = {
  sponsors: "PITCH_SPONSORS_RECIPIENTS",
  dispensary: "PITCH_DISPENSARY_RECIPIENTS"
};

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export type PitchAccess = { ok: false } | { ok: true; recipient: string | null };

/**
 * Checks the URL token for this audience (timing-safe). The shared token still works and
 * records no recipient; a per-recipient token also returns that recipient's label.
 */
export function checkPitchAccess(audience: PitchAudience, token: string | undefined): PitchAccess {
  if (!token) return { ok: false };

  const shared = process.env[ENV_KEYS[audience]];
  if (shared && shared.length >= 32 && safeEqual(token, shared)) {
    return { ok: true, recipient: null };
  }

  const entries = (process.env[RECIPIENT_ENV_KEYS[audience]] ?? "").split(",");
  for (const entry of entries) {
    const at = entry.indexOf(":");
    if (at < 1) continue;
    const label = entry.slice(0, at).trim();
    const secret = entry.slice(at + 1).trim();
    if (label && secret.length >= 32 && safeEqual(token, secret)) {
      return { ok: true, recipient: label };
    }
  }

  return { ok: false };
}

/** True only when the URL token matches a secret for this audience. */
export function isValidPitchToken(audience: PitchAudience, token: string | undefined): boolean {
  return checkPitchAccess(audience, token).ok;
}
