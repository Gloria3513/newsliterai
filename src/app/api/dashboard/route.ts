import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherStats, getQuizzesByTeacher, getClassesByTeacher, getStudentResults, getStudentClasses } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "로그인 필요" }, { status: 401 });

  if (user.role === "teacher") {
    const stats = getTeacherStats(user.id);
    const recentQuizzes = getQuizzesByTeacher(user.id).slice(0, 5);
    const classes = getClassesByTeacher(user.id);
    return NextResponse.json({ stats, recentQuizzes, classes });
  } else {
    const results = getStudentResults(user.id);
    const classes = getStudentClasses(user.id);
    const totalQuizzes = results.length;
    const avgScore = results.length > 0
      ? Math.round(results.reduce((sum: number, r: any) => sum + (r.score / r.total) * 100, 0) / results.length)
      : 0;
    return NextResponse.json({
      stats: { totalQuizzes, avgScore, classCount: classes.length },
      recentResults: results.slice(0, 10),
      classes,
    });
  }
}
