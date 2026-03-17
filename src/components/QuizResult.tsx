"use client";

interface Props {
  score: number;
  total: number;
  onRetry: () => void;
  onHome: () => void;
}

export default function QuizResult({ score, total, onRetry, onHome }: Props) {
  const percentage = Math.round((score / total) * 100);

  const getMessage = () => {
    if (percentage >= 80) return { text: "훌륭해요! 미디어 리터러시 역량이 뛰어나요!", color: "text-green-600" };
    if (percentage >= 60) return { text: "좋아요! 조금만 더 연습하면 완벽해질 거예요.", color: "text-blue-600" };
    if (percentage >= 40) return { text: "괜찮아요! 뉴스를 더 꼼꼼히 살펴보는 습관을 길러보세요.", color: "text-orange-600" };
    return { text: "미디어 리터러시 학습이 더 필요해요. 다시 도전해볼까요?", color: "text-red-600" };
  };

  const message = getMessage();

  return (
    <div className="max-w-md mx-auto text-center py-12">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
        {/* 점수 원형 */}
        <div className="relative w-32 h-32 mx-auto mb-6">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="54" fill="none"
              stroke={percentage >= 60 ? "#3b82f6" : "#f97316"}
              strokeWidth="8"
              strokeDasharray={`${(percentage / 100) * 339.3} 339.3`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-gray-900">{percentage}%</span>
          </div>
        </div>

        <p className="text-lg font-semibold text-gray-900 mb-1">
          {total}문제 중 {score}문제 정답
        </p>
        <p className={`text-sm ${message.color} mb-8`}>{message.text}</p>

        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg
                       hover:bg-gray-50 transition-colors font-medium"
          >
            다시 풀기
          </button>
          <button
            onClick={onHome}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg
                       hover:bg-blue-700 transition-colors font-medium"
          >
            새 퀴즈 만들기
          </button>
        </div>
      </div>
    </div>
  );
}
