import { NextResponse } from "next/server";
import { getWikiSummary, getMultipleWikiSummaries } from "@/lib/wiki";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("q");
  const keywords = searchParams.get("keywords"); // 쉼표 구분

  if (keywords) {
    const kwList = keywords.split(",").map((k) => k.trim()).filter(Boolean).slice(0, 5);
    const summaries = await getMultipleWikiSummaries(kwList);
    return NextResponse.json({
      summaries: Object.fromEntries(summaries),
    });
  }

  if (!keyword) {
    return NextResponse.json({ error: "키워드를 입력해주세요 (?q=키워드)" }, { status: 400 });
  }

  const summary = await getWikiSummary(keyword);
  if (!summary) {
    return NextResponse.json({ error: "위키백과에서 정보를 찾을 수 없습니다" }, { status: 404 });
  }

  return NextResponse.json({ summary });
}
