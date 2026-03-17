import { NextResponse } from "next/server";

// signup은 클라이언트에서 Supabase Auth를 직접 호출합니다.
// 이 route는 하위 호환성을 위해 유지합니다.
export async function POST() {
  return NextResponse.json(
    { error: "클라이언트에서 Supabase Auth를 직접 사용하세요." },
    { status: 410 }
  );
}
