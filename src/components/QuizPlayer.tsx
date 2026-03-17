"use client";

import { useState } from "react";
import type { GeneratedQuiz, QuizQuestion } from "@/lib/ai/generate-quiz";

interface Props {
  quiz: GeneratedQuiz & { id: string };
  onComplete: (result: {
    score: number;
    total: number;
    answers: any[];
  }) => void;
  onBack: () => void;
}

export default function QuizPlayer({ quiz, onComplete, onBack }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const question = quiz.questions[currentIndex];
  const isLastQuestion = currentIndex === quiz.questions.length - 1;
  const hasSelected = selectedAnswers[currentIndex] !== undefined;

  const handleSelect = (optionIndex: number) => {
    if (showExplanation) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
  };

  const handleCheck = () => {
    setShowExplanation(true);
  };

  const handleNext = () => {
    setShowExplanation(false);
    if (isLastQuestion) {
      submitResults();
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const submitResults = async () => {
    setIsSubmitting(true);
    const answers = quiz.questions.map((q, i) => ({
      questionId: q.id,
      selectedIndex: selectedAnswers[i] ?? -1,
    }));

    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quiz.id,
          studentName: "",
          answers,
        }),
      });
      const result = await res.json();
      onComplete(result);
    } catch {
      // 오프라인에서도 결과 계산
      const score = quiz.questions.filter(
        (q, i) => selectedAnswers[i] === q.correctIndex
      ).length;
      onComplete({ score, total: quiz.questions.length, answers: [] });
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryColors: Record<string, string> = {
    팩트체크: "bg-red-100 text-red-700",
    미디어분석: "bg-purple-100 text-purple-700",
    비판적사고: "bg-green-100 text-green-700",
    정보판별: "bg-orange-100 text-orange-700",
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-700 text-sm"
        >
          ← 돌아가기
        </button>
        <span className="text-sm text-gray-500">
          {currentIndex + 1} / {quiz.questions.length}
        </span>
      </div>

      {/* 진행 바 */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all"
          style={{
            width: `${((currentIndex + 1) / quiz.questions.length) * 100}%`,
          }}
        />
      </div>

      {/* 퀴즈 카드 */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="flex items-center gap-2 mb-4">
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${categoryColors[question.category] || "bg-gray-100"}`}
          >
            {question.category}
          </span>
          <span className="text-xs text-gray-400">{question.difficulty}</span>
        </div>

        <h2 className="text-lg font-semibold text-gray-900 mb-6 leading-relaxed">
          {question.question}
        </h2>

        <div className="space-y-3 mb-6">
          {question.options.map((option, i) => {
            const isSelected = selectedAnswers[currentIndex] === i;
            const isCorrect = i === question.correctIndex;

            let style = "border-gray-200 hover:border-blue-300 bg-white";
            if (showExplanation) {
              if (isCorrect) style = "border-green-500 bg-green-50";
              else if (isSelected && !isCorrect)
                style = "border-red-500 bg-red-50";
            } else if (isSelected) {
              style = "border-blue-500 bg-blue-50";
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={showExplanation}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${style}`}
              >
                <span className="font-medium text-gray-400 mr-3">
                  {["A", "B", "C", "D"][i]}
                </span>
                <span className="text-gray-800">{option}</span>
              </button>
            );
          })}
        </div>

        {/* 해설 */}
        {showExplanation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-800 mb-1">해설</p>
            <p className="text-sm text-blue-700 leading-relaxed">
              {question.explanation}
            </p>
            {question.relatedArticle.url && (
              <a
                href={question.relatedArticle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-500 hover:underline mt-2 inline-block"
              >
                관련 기사: [{question.relatedArticle.source}]{" "}
                {question.relatedArticle.title}
              </a>
            )}
          </div>
        )}

        {/* 버튼 */}
        {!showExplanation ? (
          <button
            onClick={handleCheck}
            disabled={!hasSelected}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium
                       hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
          >
            정답 확인
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium
                       hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
          >
            {isSubmitting
              ? "제출 중..."
              : isLastQuestion
                ? "결과 보기"
                : "다음 문제"}
          </button>
        )}
      </div>
    </div>
  );
}
