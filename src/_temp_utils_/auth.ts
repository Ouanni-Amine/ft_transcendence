// TEMPORARY helpers to read the logged-in user.
// Remove once the auth part has its own version.
//
// They read the "token" cookie set at login (email/password or Google)
// and check it with JWT_SECRET. Server only: use them in server
// components, server actions and route handlers, never in "use client".

import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import jwt from "jsonwebtoken";

// What the login puts inside the token
export type SessionUser = {
  userId: string;
  username: string | null;
  email: string;
};

// The logged-in user, or null if not logged in (no cookie, expired or fake)
export const getCurrentUser = async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  // jwt.verify reads the current time (to check if the token expired).
  // With cacheComponents, Next.js needs to know this runs per request.
  await connection();

  try {
    return jwt.verify(token, process.env.JWT_SECRET as string) as SessionUser;
  } catch {
    return null;
  }
};

// Just the id, or null
export const getCurrentUserId = async (): Promise<string | null> => {
  const user = await getCurrentUser();
  return user?.userId ?? null;
};

// true if someone is logged in
export const isLoggedIn = async (): Promise<boolean> => {
  return (await getCurrentUser()) !== null;
};
