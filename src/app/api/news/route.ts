import { NextResponse } from "next/server";
import { getNewsProvider } from "@/lib/news";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "today";
  const query = searchParams.get("q") || "";

  const provider = getNewsProvider();

  try {
    switch (action) {
      case "today":
        const issues = await provider.getTodayIssues();
        return NextResponse.json({ issues });

      case "search":
        if (!query)
          return NextResponse.json(
            { error: "검색어를 입력해주세요" },
            { status: 400 }
          );
        const articles = await provider.searchNews(query);
        return NextResponse.json({ articles });

      case "trend":
        if (!query)
          return NextResponse.json(
            { error: "키워드를 입력해주세요" },
            { status: 400 }
          );
        const trend = await provider.getKeywordTrend(query);
        return NextResponse.json({ trend });

      case "related":
        if (!query)
          return NextResponse.json(
            { error: "키워드를 입력해주세요" },
            { status: 400 }
          );
        const related = await provider.getRelatedWords(query);
        return NextResponse.json({ related });

      default:
        return NextResponse.json(
          { error: "알 수 없는 action" },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error("News API error:", error);
    return NextResponse.json(
      { error: "뉴스 데이터를 가져오는데 실패했습니다" },
      { status: 500 }
    );
  }
}
