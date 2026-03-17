// Wikipedia API — 뉴스 키워드 배경지식 자동 제공 (완전 무료, 인증 불필요)

export interface WikiSummary {
  title: string;
  extract: string; // 요약 텍스트
  thumbnail?: string; // 대표 이미지
  url: string;
}

// 키워드로 한국어 위키백과 요약 가져오기
export async function getWikiSummary(keyword: string): Promise<WikiSummary | null> {
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(keyword)}`,
      { headers: { "User-Agent": "NewsLiterAI/1.0 (educational platform)" } }
    );

    if (!res.ok) return null;

    const data = await res.json();
    if (data.type === "disambiguation") return null; // 동음이의어 페이지 스킵

    return {
      title: data.title,
      extract: data.extract || "",
      thumbnail: data.thumbnail?.source,
      url: data.content_urls?.desktop?.page || `https://ko.wikipedia.org/wiki/${keyword}`,
    };
  } catch {
    return null;
  }
}

// 여러 키워드에 대해 병렬로 배경지식 가져오기
export async function getMultipleWikiSummaries(
  keywords: string[]
): Promise<Map<string, WikiSummary>> {
  const results = new Map<string, WikiSummary>();
  const summaries = await Promise.all(keywords.map((kw) => getWikiSummary(kw)));

  keywords.forEach((kw, i) => {
    if (summaries[i]) results.set(kw, summaries[i]!);
  });

  return results;
}
