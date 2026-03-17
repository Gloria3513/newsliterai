"use client";

import { useState } from "react";
import type { TodayIssue } from "@/lib/news/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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

export default function NewsIssueCard({ issue, onGenerateQuiz, isGenerating }: Props) {
  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [showWiki, setShowWiki] = useState(false);

  const handleShowWiki = async () => {
    if (wiki) { setShowWiki(!showWiki); return; }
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
    <div className="group rounded-2xl p-6 bg-white border border-slate-200/60 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-600 transition-colors">
          #{issue.topic}
        </h3>
        <Badge variant="teal">관심도 {issue.trendScore}</Badge>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {issue.relatedKeywords.map((kw) => (
          <span key={kw} className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">
            {kw}
          </span>
        ))}
      </div>

      <div className="space-y-1.5 mb-4">
        {issue.articles.slice(0, 3).map((article) => (
          <div key={article.id} className="flex items-start gap-2 text-sm">
            <span className="text-slate-400 shrink-0 text-xs">[{article.source}]</span>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-teal-600 line-clamp-1 transition-colors"
            >
              {article.title}
            </a>
          </div>
        ))}
      </div>

      {/* 위키백과 */}
      <button
        onClick={handleShowWiki}
        className="w-full text-left text-xs text-slate-400 hover:text-teal-500 mb-3 flex items-center gap-1 transition-colors"
      >
        <span className="text-[10px]">{showWiki ? "▼" : "▶"}</span>
        <span>배경지식 보기</span>
      </button>

      {showWiki && (
        <div className="bg-slate-50 rounded-xl p-4 mb-4 text-sm">
          {wikiLoading ? (
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              <div className="w-3 h-3 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              정보를 가져오는 중...
            </div>
          ) : wiki ? (
            <div>
              <div className="flex gap-3">
                {wiki.thumbnail && (
                  <img src={wiki.thumbnail} alt={wiki.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                )}
                <div>
                  <p className="font-medium text-slate-800 mb-1 text-sm">{wiki.title}</p>
                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{wiki.extract}</p>
                </div>
              </div>
              <a href={wiki.url} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-500 hover:underline mt-2 inline-block">
                위키백과에서 더 보기 →
              </a>
            </div>
          ) : (
            <p className="text-slate-400 text-xs">관련 정보가 없습니다.</p>
          )}
        </div>
      )}

      <Button
        fullWidth
        loading={isGenerating}
        onClick={() => onGenerateQuiz(issue.topic)}
        disabled={isGenerating}
      >
        {isGenerating ? "퀴즈 생성 중..." : "이 이슈로 퀴즈 만들기"}
      </Button>
    </div>
  );
}
