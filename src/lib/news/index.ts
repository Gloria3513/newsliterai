import { createRssProvider } from "./rss-provider";
import { createGnewsProvider } from "./gnews-provider";
import type { NewsProvider } from "./types";

export type { NewsProvider, NewsArticle, TodayIssue, KeywordTrend, RelatedWord } from "./types";

let provider: NewsProvider | null = null;

export function getNewsProvider(): NewsProvider {
  if (!provider) {
    const gnewsKey = process.env.GNEWS_API_KEY;
    if (gnewsKey) {
      // GNews API 키가 있으면 GNews 사용 (더 정확한 한국 뉴스)
      provider = createGnewsProvider(gnewsKey);
    } else {
      // 없으면 RSS 폴백
      provider = createRssProvider();
    }
    // TODO: 빅카인즈 API 키 확보 후 createBigKindsProvider()로 교체
  }
  return provider;
}
