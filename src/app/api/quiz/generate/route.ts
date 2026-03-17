import { NextResponse } from "next/server";
import { getNewsProvider } from "@/lib/news";
import { generateQuizFromIssue } from "@/lib/ai/generate-quiz";
import { saveQuiz, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    const body = await request.json();
    const { topic, grade = "중등", questionCount = 5, classId } = body;

    const provider = getNewsProvider();
    const issues = await provider.getTodayIssues();

    const targetIssue = topic
      ? issues.find((i) => i.topic.includes(topic)) || issues[0]
      : issues[0];

    if (!targetIssue) {
      return NextResponse.json({ error: "오늘의 뉴스 이슈를 찾을 수 없습니다" }, { status: 404 });
    }

    const quiz = await generateQuizFromIssue(targetIssue, grade, questionCount);
    const quizId = generateId();

    await saveQuiz({
      id: quizId,
      title: quiz.title,
      description: quiz.description,
      grade: quiz.grade,
      topic: targetIssue.topic,
      questions: quiz.questions,
      teacherId: user?.role === "teacher" ? user.id : undefined,
      classId: classId || undefined,
    });

    return NextResponse.json({ quiz: { ...quiz, id: quizId } });
  } catch (error: any) {
    console.error("Quiz generation error:", error);
    return NextResponse.json({ error: `퀴즈 생성 실패: ${error.message}` }, { status: 500 });
  }
}
