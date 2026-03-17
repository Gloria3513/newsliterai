"use client";

import { useState } from "react";
import type { TodayIssue } from "@/lib/news/types";

interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
}

interface Props {
  issue: TodayIssue;
  onGenerateQuiz: (topic: string) => void;
  isGenerating: boolean;
}

export default function NewsIssueCard({
  issue,
  onGenerateQuiz,
  isGenerating,
}: Props) {
  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [showWiki, setShowWiki] = useState(false);

  const handleShowWiki = async () => {
    if (wiki) {
      setShowWiki(!showWiki);
      return;
    }
    setWikiLoading(true);
    setShowWiki(true);
    try {
      const res = await fetch(`/api/wiki?q=${encodeURIComponent(issue.topic)}`);
      const data = await res.json();
      if (data.summary) setWiki(data.summary);
    } catch {}
    setWikiLoading(false);
  };

  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow bg-white">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-bold text-gray-900">#{issue.topic}</h3>
        <span className="bg-blue-100 text-blue-700 text-sm font-medium px-3 py-1 rounded-full">
          관심도 {issue.trendScore}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {issue.relatedKeywords.map((kw) => (
          <span
            key={kw}
            className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded"
          >
            {kw}
          </span>
        ))}
      </div>

      <div className="space-y-2 mb-4">
        {issue.articles.slice(0, 3).map((article) => (
          <div key={article.id} className="flex items-start gap-2 text-sm">
            <span className="text-gray-400 shrink-0">[{article.source}]</span>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-700 hover:text-blue-600 line-clamp-1"
            >
              {article.title}
            </a>
          </div>
        ))}
      </div>

      {/* 위키백과 배경지식 */}
      <button
        onClick={handleShowWiki}
        className="w-full text-left text-xs text-gray-400 hover:text-blue-500 mb-3 flex items-center gap-1"
      >
        <span>{showWiki ? "▼" : "▶"}</span>
        <span>배경지식 보기 (위키백과)</span>
      </button>

      {showWiki && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm">
          {wikiLoading ? (
            <p className="text-gray-400 text-xs">위키백과에서 정보를 가져오는 중...</p>
          ) : wiki ? (
            <div>
              <div className="flex gap-3">
                {wiki.thumbnail && (
                  <img
                    src={wiki.thumbnail}
                    alt={wiki.title}
                    className="w-16 h-16 rounded object-cover shrink-0"
                  />
                )}
                <div>
                  <p className="font-medium text-gray-800 mb-1">{wiki.title}</p>
                  <p className="text-gray-600 text-xs leading-relaxed line-clamp-3">
                    {wiki.extract}
                  </p>
                </div>
              </div>
              <a
                href={wiki.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-500 hover:underline mt-2 inline-block"
              >
                위키백과에서 더 보기 →
              </a>
            </div>
          ) : (
            <p className="text-gray-400 text-xs">이 주제에 대한 위키백과 정보가 없습니다.</p>
          )}
        </div>
      )}

      <button
        onClick={() => onGenerateQuiz(issue.topic)}
        disabled={isGenerating}
        className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium
                   hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed
                   transition-colors"
      >
        {isGenerating ? "퀴즈 생성 중..." : "이 이슈로 퀴즈 만들기"}
      </button>
    </div>
  );
}
