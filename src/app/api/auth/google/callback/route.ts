import bcrypt from "bcryptjs";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get("code");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=google_failed", origin));
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    const profile = (await userRes.json()) as { email?: string; name?: string };
    const email = profile.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.redirect(new URL("/login?error=google_failed", origin));
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      const randomPass = crypto.randomBytes(24).toString("hex");
      const passwordHash = await bcrypt.hash(randomPass, 10);
      user = await prisma.user.create({
        data: {
          name: profile.name?.trim() || email.split("@")[0],
          email,
          phone: "-",
          password_hash: passwordHash,
          role: "CUSTOMER",
        },
      });
    }

    await setSessionCookie({
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    });

    return NextResponse.redirect(
      new URL(user.role === "OWNER" ? "/admin" : "/booking", origin)
    );
  } catch {
    return NextResponse.redirect(new URL("/login?error=google_failed", origin));
  }
}
