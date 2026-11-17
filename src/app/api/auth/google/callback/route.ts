import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");

    if (!code) {
      return NextResponse.redirect(new URL("/login?error=NoCode", req.url));
    }

    const body = new URLSearchParams({
      code: code,
      client_id: process.env.CLIENT_ID as string,
      client_secret: process.env.CLIENT_SECRET as string,
      redirect_uri: process.env.REDIRECT_GOOGLE_URI as string,
      grant_type: "authorization_code",
    });

    const googleUrl = "https://oauth2.googleapis.com/token";

    const response = await fetch(googleUrl, {
      body,
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const data = await response.json();

    const accessToken = data.access_token;

    const userResoponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );

    const userData = await userResoponse.json();

    const user = await prisma.user.upsert({
      where: { email: userData.email },
      create: { email: userData.email, name: userData.name },
      update: { name: userData.name },
    });

    const payLoad = {
      userId: user.id,
      username: user.name,
      email: user.email,
    };

    const token = jwt.sign(payLoad, process.env.JWT_SECRET as string, {
      expiresIn: "1d",
    });

    const cookieStore = await cookies();

    cookieStore.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.redirect(new URL("/organizations", req.url));
  } catch (error: any) {
    console.error("handleGoogle:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
