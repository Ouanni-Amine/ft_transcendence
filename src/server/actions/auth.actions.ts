"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { registerSchema, loginSchema } from "@/schemas/auth.schema";
import type { RegisterInput, LoginInput } from "@/schemas/auth.schema";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { sendVerificationEmail } from "@/lib/email";
import { ActionResult } from "@/types/organization.types";

const DAY = 24 * 60 * 60 * 1000;
const SESSION_MAX_AGE = 60 * 60 * 24;
const STATE_MAX_AGE = 10 * 60;

export async function handleRegister(input: RegisterInput) {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success)
    return {
      success: false,
      message: parsed.error.issues[0].message,
    };

  const data = parsed.data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existingUser)
      return { success: false, message: "Email already in use" };

    const salt = await bcrypt.genSalt(12);

    const hashedPassword = await bcrypt.hash(data.password, salt);

    const verificationToken = randomBytes(32).toString("hex");

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: hashedPassword,
        verificationToken,
        verificationExpires: new Date(Date.now() + DAY),
      },
      select: { id: true, name: true, email: true },
    });

    const mailRes = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      token: verificationToken,
    });

    if (!mailRes.success) {
      await prisma.user.delete({ where: { id: user.id } });
      return { success: false, message: "Failed to send verification email" };
    }

    return {
      success: true,
      data: user,
      message: "Check your email to verify your account",
    };
  } catch (error) {
    console.error("handleRegister :", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleLogin(input: LoginInput) {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0].message,
    };
  }

  const data = parsed.data;
  try {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        emailVerifiedAt: true,
      },
    });

    if (!user || !user.passwordHash) {
      return { success: false, message: "Invalid email or password" };
    }

    const isValidPassword = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );

    if (!isValidPassword) {
      return { success: false, message: "Invalid email or password" };
    }

    if (!user.emailVerifiedAt) {
      return {
        success: false,
        message:
          "Please verify your email first. Check your inbox for the verification link.",
      };
    }

    const token = jwt.sign(
      { userId: user.id, username: user.name, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: SESSION_MAX_AGE },
    );

    const cookieStore = await cookies();

    cookieStore.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
      path: "/",
    });

    return { success: true, message: "User login successful" };
  } catch (error) {
    console.error("handle login:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleVerifyEmail(
  token: string,
): Promise<ActionResult<null>> {
  try {
    const user = await prisma.user.findUnique({
      where: { verificationToken: token },
      select: { id: true, verificationExpires: true },
    });

    if (
      !user ||
      !user.verificationExpires ||
      user.verificationExpires < new Date()
    ) {
      return { success: false, message: "Invalid or expired link" };
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: new Date(),
        verificationToken: null,
        verificationExpires: null,
      },
    });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleVerifyEmail:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleLogout() {
  try {
    const cookieStore = await cookies();

    cookieStore.delete("token");
  } catch (error) {
    console.error("handleLogout:", error);
    return { success: false, message: "Internal server error" };
  }
  redirect("/login");
}

export async function prepareGoogleLogin(): Promise<string> {
  const state = randomBytes(32).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set({
    name: "oauth_state",
    value: state,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: STATE_MAX_AGE,
    path: "/",
  });

  return state;
}
