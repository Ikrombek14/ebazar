// EGASI: Doniyor — ROADMAP.md, 1-vazifa
// Token va foydalanuvchini saqlash/o'qish, useUser() hook, login/register.
// Faqat client komponentlardan ("use client") import qiling.

import { useSyncExternalStore } from "react";
import { api, ApiError } from "./api";
import type { Role, User } from "./types";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const TOKEN_KEY = "token"; // api.ts shu kalitdan o'qiydi
const USER_KEY = "user";
const EVENT = "ebazar-auth";

interface AuthResponse {
  token: string;
  user: User;
}

// ---------- saqlash ----------

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

let cachedRaw: string | null = null;
let cachedUser: User | null = null;

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (raw === cachedRaw) return cachedUser; // useSyncExternalStore uchun bir xil obyekt
  cachedRaw = raw;
  try {
    cachedUser = raw ? (JSON.parse(raw) as User) : null;
  } catch {
    cachedUser = null;
  }
  return cachedUser;
}

export function saveAuth({ token, user }: AuthResponse) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(EVENT));
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(EVENT));
}

// ---------- hook ----------

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // boshqa tabda kirish/chiqish
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * Joriy foydalanuvchi.
 * `undefined` — hali o'qilmagan (server render), `null` — kirmagan.
 */
export function useUser(): User | null | undefined {
  return useSyncExternalStore(subscribe, getUser, () => undefined);
}

// ---------- so'rovlar ----------

export interface RegisterInput {
  name: string;
  phone: string;
  password: string;
  role: Exclude<Role, "admin">;
}

export async function register(input: RegisterInput): Promise<User> {
  const res = USE_MOCK
    ? await mockRegister(input)
    : await api<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
  saveAuth(res);
  return res.user;
}

export async function login(phone: string, password: string): Promise<User> {
  const res = USE_MOCK
    ? await mockLogin(phone, password)
    : await api<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ phone, password }),
      });
  saveAuth(res);
  return res.user;
}

// ---------- soxta rejim (NEXT_PUBLIC_USE_MOCK=true) ----------
// docs/DATABASE.md dagi seed foydalanuvchilari bilan bir xil.

interface MockUser extends User {
  password: string;
}

const MOCK_USERS_KEY = "mock_users";
const seedUsers: MockUser[] = [
  { id: 1, name: "Texno Do'kon", phone: "+998900000001", role: "seller", password: "123456" },
  { id: 2, name: "Ali Valiyev", phone: "+998900000002", role: "buyer", password: "123456" },
];

function mockUsers(): MockUser[] {
  const raw = localStorage.getItem(MOCK_USERS_KEY);
  return raw ? (JSON.parse(raw) as MockUser[]) : seedUsers;
}

function toAuth(u: MockUser): AuthResponse {
  const user: User = { id: u.id, name: u.name, phone: u.phone, role: u.role };
  return { token: `mock-${u.id}`, user };
}

async function mockRegister(input: RegisterInput): Promise<AuthResponse> {
  const users = mockUsers();
  if (users.some((u) => u.phone === input.phone)) {
    throw new ApiError(400, "Bu telefon raqam allaqachon ro'yxatdan o'tgan");
  }
  const user: MockUser = { ...input, id: Math.max(...users.map((u) => u.id)) + 1 };
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...users, user]));
  return toAuth(user);
}

async function mockLogin(phone: string, password: string): Promise<AuthResponse> {
  const user = mockUsers().find((u) => u.phone === phone && u.password === password);
  if (!user) throw new ApiError(401, "Telefon yoki parol noto'g'ri");
  return toAuth(user);
}
