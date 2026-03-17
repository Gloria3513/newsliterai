import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createClass,
  getClassesByTeacher,
  getStudentClasses,
  getClassById,
  getClassStudents,
  getQuizzesByClass,
  getClassResults,
  generateId,
  generateJoinCode,
} from "@/lib/db";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "로그인 필요" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const classId = searchParams.get("id");

  if (classId) {
    const cls = await getClassById(classId);
    if (!cls) return NextResponse.json({ error: "학급 없음" }, { status: 404 });

    const students = await getClassStudents(classId);
    const quizzes = await getQuizzesByClass(classId);
    const results = await getClassResults(classId);

    return NextResponse.json({ class: cls, students, quizzes, results });
  }

  if (user.role === "teacher") {
    const classes = await getClassesByTeacher(user.id);
    return NextResponse.json({ classes });
  } else {
    const classes = await getStudentClasses(user.id);
    return NextResponse.json({ classes });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "로그인 필요" }, { status: 401 });
  if (user.role !== "teacher") return NextResponse.json({ error: "교사만 학급을 생성할 수 있습니다" }, { status: 403 });

  try {
    const { name, grade, school } = await request.json();
    if (!name || !grade) {
      return NextResponse.json({ error: "학급명과 학년을 입력해주세요" }, { status: 400 });
    }

    const id = generateId();
    const joinCode = generateJoinCode();

    await createClass({ id, name, teacherId: user.id, joinCode, grade, school });

    return NextResponse.json({
      class: { id, name, joinCode, grade, school, teacher_id: user.id },
    });
  } catch (error: any) {
    return NextResponse.json({ error: "학급 생성 실패" }, { status: 500 });
  }
}
