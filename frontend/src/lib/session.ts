"use client";

import { useSyncExternalStore } from "react";
import type { User } from "./types";

const TOKEN_KEY = "token";
const USER_KEY = "user";
const EVENT = "ebazar:session";

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function snapshot(): string {
  if (typeof window === "undefined") return "";
  const token = localStorage.getItem(TOKEN_KEY) || "";
  const user = localStorage.getItem(USER_KEY) || "";
  return `${token}|${user}`;
}

export function setSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  emit();
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  emit();
}

export function getSession(): { token: string | null; user: User | null } {
  if (typeof window === "undefined") return { token: null, user: null };
  const token = localStorage.getItem(TOKEN_KEY);
  const raw = localStorage.getItem(USER_KEY);
  let user: User | null = null;
  try {
    user = raw ? (JSON.parse(raw) as User) : null;
  } catch {
    user = null;
  }
  return { token, user };
}

export function useSession() {
  const snap = useSyncExternalStore(subscribe, snapshot, () => "");
  if (!snap) return { token: null, user: null as User | null };
  const [rawToken, rawUser] = snap.split("|");
  let user: User | null = null;
  try {
    user = rawUser ? (JSON.parse(rawUser) as User) : null;
  } catch {
    user = null;
  }
  return { token: rawToken || null, user };
}
