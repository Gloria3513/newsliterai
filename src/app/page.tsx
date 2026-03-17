"use client";

import { useState, useEffect } from "react";
import type { TodayIssue } from "@/lib/news/types";
import type { GeneratedQuiz } from "@/lib/ai/generate-quiz";
import NewsIssueCard from "@/components/NewsIssueCard";
import QuizPlayer from "@/components/QuizPlayer";
import QuizResult from "@/components/QuizResult";

type View = "home" | "quiz" | "result";
type Grade = "초등" | "중등" | "고등";

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [issues, setIssues] = useState<TodayIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingTopic, setGeneratingTopic] = useState<string | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<
    (GeneratedQuiz & { id: string }) | null
  >(null);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    total: number;
  } | null>(null);
  const [grade, setGrade] = useState<Grade>("중등");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodayIssues();
  }, []);

  const fetchTodayIssues = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/news?action=today");
      const data = await res.json();
      setIssues(data.issues || []);
    } catch {
      setError("뉴스를 불러오는데 실패했습니다. 잠시 후 다시 시도해주세요.");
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

  const handleQuizComplete = (result: {
    score: number;
    total: number;
    answers: any[];
  }) => {
    setQuizResult(result);
    setView("result");
  };

  // 결과 화면
  if (view === "result" && quizResult) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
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

  // 퀴즈 플레이 화면
  if (view === "quiz" && currentQuiz) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <QuizPlayer
          quiz={currentQuiz}
          onComplete={handleQuizComplete}
          onBack={() => {
            setView("home");
            setCurrentQuiz(null);
          }}
        />
      </main>
    );
  }

  // 홈 화면
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* 학년 선택 */}
        <div className="flex items-center gap-4 mb-8">
          <span className="text-sm font-medium text-gray-700">학년 선택:</span>
          <div className="flex gap-2">
            {(["초등", "중등", "고등"] as Grade[]).map((g) => (
              <button
                key={g}
                onClick={() => setGrade(g)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  grade === g
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* 에러 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* 오늘의 이슈 */}
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          오늘의 뉴스 이슈
        </h2>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-4" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        ) : issues.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="mb-2">오늘의 이슈를 불러올 수 없습니다.</p>
            <button
              onClick={fetchTodayIssues}
              className="text-blue-600 hover:underline text-sm"
            >
              다시 시도
            </button>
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
