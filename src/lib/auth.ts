import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function getCurrentUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string);

    if (typeof payload === "string" || typeof payload.userId !== "string")
      return null;

    return payload.userId;
  } catch {
    return null;
  }
}
