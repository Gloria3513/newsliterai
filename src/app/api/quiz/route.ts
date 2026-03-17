import { NextResponse } from "next/server";
import { getQuizzes, getQuiz, saveQuizResult, getQuizResults } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const quiz = await getQuiz(id);
    if (!quiz) return NextResponse.json({ error: "퀴즈를 찾을 수 없습니다" }, { status: 404 });
    const results = await getQuizResults(id);
    return NextResponse.json({ quiz, results });
  }

  const quizzes = await getQuizzes();
  return NextResponse.json({ quizzes });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();
    const { quizId, answers } = body;

    if (!quizId || !answers) {
      return NextResponse.json({ error: "quizId와 answers가 필요합니다" }, { status: 400 });
    }

    const quiz = await getQuiz(quizId);
    if (!quiz) return NextResponse.json({ error: "퀴즈를 찾을 수 없습니다" }, { status: 404 });

    const gradedAnswers = answers.map((a: any, i: number) => {
      const question = quiz.questions[i];
      return { ...a, isCorrect: question && a.selectedIndex === question.correctIndex };
    });

    const score = gradedAnswers.filter((a: any) => a.isCorrect).length;

    await saveQuizResult({
      quizId,
      studentId: user?.id || "anonymous",
      answers: gradedAnswers,
      score,
      total: quiz.questions.length,
    });

    return NextResponse.json({ score, total: quiz.questions.length, answers: gradedAnswers });
  } catch (error: any) {
    return NextResponse.json({ error: `결과 저장 실패: ${error.message}` }, { status: 500 });
  }
}
