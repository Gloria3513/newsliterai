// 빅카인즈 API 응답 스키마와 호환되는 통일 인터페이스
// 나중에 빅카인즈 API로 교체할 때 이 타입만 유지하면 됨

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  source: string; // 언론사명
  category: string;
  publishedAt: string; // ISO 8601
  url: string;
  keywords: string[];
}

export interface TodayIssue {
  topic: string;
  relatedKeywords: string[];
  articles: NewsArticle[];
  trendScore: number; // 0~100
}

export interface KeywordTrend {
  keyword: string;
  counts: { date: string; count: number }[];
}

export interface RelatedWord {
  keyword: string;
  related: { word: string; weight: number }[];
}

// 뉴스 제공자 인터페이스 — BigKinds든 RSS든 이 인터페이스만 구현
export interface NewsProvider {
  getTodayIssues(): Promise<TodayIssue[]>;
  searchNews(query: string, limit?: number): Promise<NewsArticle[]>;
  getKeywordTrend(keyword: string, days?: number): Promise<KeywordTrend>;
  getRelatedWords(keyword: string): Promise<RelatedWord>;
}
