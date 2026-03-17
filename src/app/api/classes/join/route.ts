import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getClassByJoinCode, joinClass } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "로그인 필요" }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "학생만 학급에 참여할 수 있습니다" }, { status: 403 });

  const { joinCode } = await request.json();
  if (!joinCode) return NextResponse.json({ error: "참여 코드를 입력해주세요" }, { status: 400 });

  const cls = await getClassByJoinCode(joinCode.toUpperCase());
  if (!cls) return NextResponse.json({ error: "유효하지 않은 참여 코드입니다" }, { status: 404 });

  await joinClass(cls.id, user.id);

  return NextResponse.json({ class: cls });
}
