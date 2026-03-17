"use client";

import { useState, useEffect } from "react";
import type { TodayIssue } from "@/lib/news/types";
import type { GeneratedQuiz } from "@/lib/ai/generate-quiz";
import { useAuth } from "@/components/auth/AuthContext";
import LandingHero from "@/components/LandingHero";
import NewsIssueCard from "@/components/NewsIssueCard";
import QuizPlayer from "@/components/QuizPlayer";
import QuizResult from "@/components/QuizResult";
import { Button } from "@/components/ui/Button";

type View = "home" | "quiz" | "result";
type Grade = "초등" | "중등" | "고등";

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [view, setView] = useState<View>("home");
  const [issues, setIssues] = useState<TodayIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingTopic, setGeneratingTopic] = useState<string | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<(GeneratedQuiz & { id: string }) | null>(null);
  const [quizResult, setQuizResult] = useState<{ score: number; total: number } | null>(null);
  const [grade, setGrade] = useState<Grade>("중등");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchTodayIssues();
  }, [user]);

  const fetchTodayIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/news?action=today");
      const data = await res.json();
      setIssues(data.issues || []);
    } catch {
      setError("뉴스를 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuiz = async (topic: string) => {
    setGeneratingTopic(topic);
    setError(null);
    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, grade, questionCount: 5 }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCurrentQuiz(data.quiz);
      setView("quiz");
    } catch (err: any) {
      setError(err.message || "퀴즈 생성에 실패했습니다.");
    } finally {
      setGeneratingTopic(null);
    }
  };

  const handleQuizComplete = (result: { score: number; total: number; answers: any[] }) => {
    setQuizResult(result);
    setView("result");
  };

  // 비로그인: 랜딩 페이지
  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) {
    return <LandingHero />;
  }

  // 결과 화면
  if (view === "result" && quizResult) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <QuizResult
          score={quizResult.score}
          total={quizResult.total}
          onRetry={() => setView("quiz")}
          onHome={() => {
            setView("home");
            setCurrentQuiz(null);
            setQuizResult(null);
          }}
        />
      </main>
    );
  }

  // 퀴즈 플레이
  if (view === "quiz" && currentQuiz) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <QuizPlayer
          quiz={currentQuiz}
          onComplete={handleQuizComplete}
          onBack={() => { setView("home"); setCurrentQuiz(null); }}
        />
      </main>
    );
  }

  // 로그인된 홈 화면
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            안녕하세요, {user.name}님
          </h2>
          <p className="text-slate-500">오늘의 뉴스로 미디어 리터러시를 진단해보세요</p>
        </div>

        {/* 학년 선택 */}
        <div className="flex items-center gap-3 mb-8">
          <span className="text-sm font-medium text-slate-500">학년:</span>
          <div className="flex gap-2">
            {(["초등", "중등", "고등"] as Grade[]).map((g) => (
              <button
                key={g}
                onClick={() => setGrade(g)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  grade === g
                    ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-teal-300 hover:text-teal-600"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* 에러 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* 오늘의 이슈 */}
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-teal-500 rounded-full" />
          오늘의 뉴스 이슈
        </h3>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200/60">
                <div className="skeleton h-5 w-1/3 mb-3" />
                <div className="skeleton h-4 w-full mb-2" />
                <div className="skeleton h-4 w-2/3 mb-4" />
                <div className="skeleton h-10 w-full" />
              </div>
            ))}
          </div>
        ) : issues.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="mb-3 text-lg">오늘의 이슈를 불러올 수 없습니다</p>
            <Button variant="outline" size="sm" onClick={fetchTodayIssues}>
              다시 시도
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {issues.map((issue) => (
              <NewsIssueCard
                key={issue.topic}
                issue={issue}
                onGenerateQuiz={handleGenerateQuiz}
                isGenerating={generatingTopic === issue.topic}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
