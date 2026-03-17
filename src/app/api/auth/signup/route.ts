import { NextResponse } from "next/server";
import { createUser, getUserByEmail } from "@/lib/db";
import { hashPassword, generateToken, setAuthCookie, generateId } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password, name, role, school, grade } = await request.json();

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "필수 항목을 모두 입력해주세요" }, { status: 400 });
    }

    if (!["teacher", "student"].includes(role)) {
      return NextResponse.json({ error: "역할은 teacher 또는 student여야 합니다" }, { status: 400 });
    }

    if (password.length < 4) {
      return NextResponse.json({ error: "비밀번호는 4자 이상이어야 합니다" }, { status: 400 });
    }

    const existing = getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "이미 가입된 이메일입니다" }, { status: 409 });
    }

    const id = generateId();
    const passwordHash = await hashPassword(password);

    createUser({ id, email, passwordHash, name, role, school, grade });

    const token = generateToken(id, role);
    await setAuthCookie(token);

    return NextResponse.json({
      user: { id, email, name, role, school, grade },
    });
  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "회원가입 실패" }, { status: 500 });
  }
}
