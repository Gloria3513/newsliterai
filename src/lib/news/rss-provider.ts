import type {
  NewsProvider,
  NewsArticle,
  TodayIssue,
  KeywordTrend,
  RelatedWord,
} from "./types";

// RSS 피드 기반 뉴스 제공자 (빅카인즈 API 대체용)
// 실제 BigKinds API 연동 시 bigkinds-provider.ts를 만들어 교체

const RSS_FEEDS = [
  {
    name: "연합뉴스",
    url: "https://www.yna.co.kr/rss/news.xml",
    category: "종합",
  },
  {
    name: "KBS",
    url: "https://world.kbs.co.kr/rss/rss_news.htm?lang=k",
    category: "종합",
  },
  {
    name: "한겨레",
    url: "https://www.hani.co.kr/rss/",
    category: "종합",
  },
];

function generateId(title: string, source: string): string {
  const str = `${title}-${source}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function extractKeywords(title: string): string[] {
  // 간단한 키워드 추출 (2글자 이상 명사 추정)
  const stopwords = [
    "것이",
    "하는",
    "있는",
    "에서",
    "으로",
    "하고",
    "이라",
    "한다",
    "된다",
    "위해",
    "대한",
    "통해",
  ];
  return title
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopwords.includes(w))
    .slice(0, 5);
}

export async function fetchRssArticles(): Promise<NewsArticle[]> {
  // rss-parser는 Node.js 환경에서만 동작하므로 dynamic import
  const Parser = (await import("rss-parser")).default;
  const parser = new Parser({
    timeout: 10000,
    headers: {
      "User-Agent": "NewsLiterAI/1.0",
    },
  });

  const allArticles: NewsArticle[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      const articles = (parsed.items || []).slice(0, 10).map((item) => ({
        id: generateId(item.title || "", feed.name),
        title: item.title || "",
        description: item.contentSnippet || item.content || "",
        source: feed.name,
        category: feed.category,
        publishedAt: item.isoDate || new Date().toISOString(),
        url: item.link || "",
        keywords: extractKeywords(item.title || ""),
      }));
      allArticles.push(...articles);
    } catch (e) {
      console.warn(`RSS fetch failed for ${feed.name}:`, e);
    }
  }

  return allArticles.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

// 키워드 빈도로 오늘의 이슈 추출
function extractTodayIssues(articles: NewsArticle[]): TodayIssue[] {
  const keywordMap = new Map<string, NewsArticle[]>();

  for (const article of articles) {
    for (const kw of article.keywords) {
      if (!keywordMap.has(kw)) keywordMap.set(kw, []);
      keywordMap.get(kw)!.push(article);
    }
  }

  return Array.from(keywordMap.entries())
    .filter(([, arts]) => arts.length >= 2) // 2건 이상 언급된 키워드만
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

export function createRssProvider(): NewsProvider {
  let cachedArticles: NewsArticle[] = [];
  let cacheTime = 0;
  const CACHE_TTL = 10 * 60 * 1000; // 10분 캐시

  async function getArticles(): Promise<NewsArticle[]> {
    if (Date.now() - cacheTime < CACHE_TTL && cachedArticles.length > 0) {
      return cachedArticles;
    }
    cachedArticles = await fetchRssArticles();
    cacheTime = Date.now();
    return cachedArticles;
  }

  return {
    async getTodayIssues(): Promise<TodayIssue[]> {
      const articles = await getArticles();
      return extractTodayIssues(articles);
    },

    async searchNews(query: string, limit = 10): Promise<NewsArticle[]> {
      const articles = await getArticles();
      return articles
        .filter(
          (a) =>
            a.title.includes(query) ||
            a.description.includes(query) ||
            a.keywords.some((k) => k.includes(query))
        )
        .slice(0, limit);
    },

    async getKeywordTrend(keyword: string): Promise<KeywordTrend> {
      // RSS로는 시계열 데이터 제한적 — mock 데이터 반환
      const today = new Date();
      const counts = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        return {
          date: date.toISOString().split("T")[0],
          count: Math.floor(Math.random() * 50) + 10,
        };
      });
      return { keyword, counts };
    },

    async getRelatedWords(keyword: string): Promise<RelatedWord> {
      const articles = await getArticles();
      const related = articles
        .filter(
          (a) => a.title.includes(keyword) || a.keywords.includes(keyword)
        )
        .flatMap((a) => a.keywords)
        .filter((k) => k !== keyword)
        .reduce(
          (acc, k) => {
            acc[k] = (acc[k] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>
        );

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
