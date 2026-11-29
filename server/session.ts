import { randomBytes } from "node:crypto";
import type { Request, Response } from "express";

const sessionCookieName = "expense_tracker_session";
const sessionLifetimeSeconds = 8 * 60 * 60;
const sessions = new Map<string, { companyId: string; expiresAt: number }>();

function readSessionToken(request: Request) {
  const prefix = `${sessionCookieName}=`;
  const cookie = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie?.slice(prefix.length) || null;
}

function sessionCookie(value: string, maxAge: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${sessionCookieName}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}

export function getSessionCompanyId(request: Request) {
  const token = readSessionToken(request);
  if (!token) return null;

  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.companyId;
}

export function startSession(request: Request, response: Response, companyId: string) {
  const previousToken = readSessionToken(request);
  if (previousToken) sessions.delete(previousToken);

  const token = randomBytes(32).toString("hex");
  sessions.set(token, {
    companyId,
    expiresAt: Date.now() + sessionLifetimeSeconds * 1000,
  });
  response.setHeader("Set-Cookie", sessionCookie(token, sessionLifetimeSeconds));
}

export function endSession(request: Request, response: Response) {
  const token = readSessionToken(request);
  if (token) sessions.delete(token);
  response.setHeader("Set-Cookie", sessionCookie("", 0));
}
