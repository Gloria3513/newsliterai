import type {
  NewsProvider,
  NewsArticle,
  TodayIssue,
  KeywordTrend,
  RelatedWord,
} from "./types";

// GNews API 기반 뉴스 제공자 (무료 100건/일)
// RSS보다 정확하고 구조화된 뉴스 데이터 제공

const GNEWS_BASE = "https://gnews.io/api/v4";

function toNewsArticle(item: any): NewsArticle {
  return {
    id: Buffer.from(item.url).toString("base64").slice(0, 16),
    title: item.title || "",
    description: item.description || "",
    source: item.source?.name || "알 수 없음",
    category: "종합",
    publishedAt: item.publishedAt || new Date().toISOString(),
    url: item.url || "",
    keywords: extractKeywords(item.title || ""),
  };
}

function extractKeywords(title: string): string[] {
  const stopwords = ["것이", "하는", "있는", "에서", "으로", "하고", "한다", "된다", "위해", "대한", "통해", "것으로", "이번"];
  return title
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopwords.includes(w))
    .slice(0, 5);
}

export function createGnewsProvider(apiKey: string): NewsProvider {
  let cachedArticles: NewsArticle[] = [];
  let cacheTime = 0;
  const CACHE_TTL = 30 * 60 * 1000; // 30분 캐시 (API 할당량 절약)

  async function fetchNews(query?: string): Promise<NewsArticle[]> {
    const now = Date.now();
    if (!query && now - cacheTime < CACHE_TTL && cachedArticles.length > 0) {
      return cachedArticles;
    }

    try {
      const params = new URLSearchParams({
        lang: "ko",
        country: "kr",
        max: "10",
        apikey: apiKey,
      });

      const endpoint = query ? "search" : "top-headlines";
      if (query) params.set("q", query);

      const res = await fetch(`${GNEWS_BASE}/${endpoint}?${params}`);
      if (!res.ok) {
        console.warn(`GNews API error: ${res.status}`);
        return cachedArticles; // 실패 시 캐시 반환
      }

      const data = await res.json();
      const articles = (data.articles || []).map(toNewsArticle);

      if (!query) {
        cachedArticles = articles;
        cacheTime = now;
      }

      return articles;
    } catch (e) {
      console.warn("GNews fetch failed:", e);
      return cachedArticles;
    }
  }

  function extractIssues(articles: NewsArticle[]): TodayIssue[] {
    const keywordMap = new Map<string, NewsArticle[]>();
    for (const article of articles) {
      for (const kw of article.keywords) {
        if (!keywordMap.has(kw)) keywordMap.set(kw, []);
        keywordMap.get(kw)!.push(article);
      }
    }

    return Array.from(keywordMap.entries())
      .filter(([, arts]) => arts.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 5)
      .map(([keyword, arts]) => ({
        topic: keyword,
        relatedKeywords: extractKeywords(arts.map((a) => a.title).join(" "))
          .filter((w) => w !== keyword)
          .slice(0, 5),
        articles: arts.slice(0, 3),
        trendScore: Math.min(100, arts.length * 20),
      }));
  }

  return {
    async getTodayIssues(): Promise<TodayIssue[]> {
      const articles = await fetchNews();
      return extractIssues(articles);
    },

    async searchNews(query: string, limit = 10): Promise<NewsArticle[]> {
      const articles = await fetchNews(query);
      return articles.slice(0, limit);
    },

    async getKeywordTrend(keyword: string): Promise<KeywordTrend> {
      // GNews 무료 티어에서는 시계열 미지원 — mock
      const today = new Date();
      const counts = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        return { date: date.toISOString().split("T")[0], count: Math.floor(Math.random() * 50) + 10 };
      });
      return { keyword, counts };
    },

    async getRelatedWords(keyword: string): Promise<RelatedWord> {
      const articles = await fetchNews(keyword);
      const related = articles
        .flatMap((a) => a.keywords)
        .filter((k) => k !== keyword)
        .reduce((acc, k) => { acc[k] = (acc[k] || 0) + 1; return acc; }, {} as Record<string, number>);

      return {
        keyword,
        related: Object.entries(related)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([word, count]) => ({ word, weight: count })),
      };
    },
  };
}
