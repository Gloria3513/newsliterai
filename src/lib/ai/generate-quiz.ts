import { GoogleGenerativeAI } from "@google/generative-ai";
import type { TodayIssue } from "@/lib/news/types";
import { getMultipleWikiSummaries } from "@/lib/wiki";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedArticle: { title: string; source: string; url: string };
  difficulty: "초급" | "중급" | "고급";
  category: "팩트체크" | "미디어분석" | "비판적사고" | "정보판별";
}

export interface GeneratedQuiz {
  title: string;
  description: string;
  grade: "초등" | "중등" | "고등";
  questions: QuizQuestion[];
  generatedAt: string;
}

export async function generateQuizFromIssue(
  issue: TodayIssue,
  grade: "초등" | "중등" | "고등" = "중등",
  questionCount: number = 5
): Promise<GeneratedQuiz> {
  const gradeGuide = {
    초등: "초등학교 4~6학년 수준. 쉬운 어휘, 짧은 문장. 흥미 유발 중심.",
    중등: "중학교 수준. 비판적 사고 유도. 미디어 리터러시 개념 포함.",
    고등: "고등학교 수준. 심층 분석, 미디어 편향·프레이밍 개념 활용.",
  };

  const articleContext = issue.articles
    .map(
      (a) =>
        `- [${a.source}] ${a.title}\n  요약: ${a.description.slice(0, 200)}`
    )
    .join("\n");

  // 위키백과에서 배경지식 가져오기
  const wikiKeywords = [issue.topic, ...issue.relatedKeywords.slice(0, 2)];
  const wikiSummaries = await getMultipleWikiSummaries(wikiKeywords);
  const wikiContext = Array.from(wikiSummaries.entries())
    .map(([kw, s]) => `- ${kw}: ${s.extract.slice(0, 150)}`)
    .join("\n");

  const prompt = `당신은 미디어 리터러시 교육 전문가입니다.
아래 오늘의 뉴스 이슈를 바탕으로 ${grade} 학생용 미디어 리터러시 퀴즈를 만들어주세요.

## 오늘의 이슈: ${issue.topic}
관련 키워드: ${issue.relatedKeywords.join(", ")}

## 관련 기사
${articleContext}

## 배경지식 (위키백과)
${wikiContext || "(배경지식 없음)"}

## 학년 가이드
${gradeGuide[grade]}

## 요청사항
${questionCount}개의 4지선다 퀴즈를 JSON으로 생성해주세요.
카테고리: 팩트체크, 미디어분석, 비판적사고, 정보판별 중 적절히 분배

## 출력 형식 (JSON만 출력, 다른 텍스트 없이)
{
  "title": "퀴즈 제목",
  "description": "퀴즈 설명 (1~2문장)",
  "questions": [
    {
      "question": "질문 텍스트",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "correctIndex": 0,
      "explanation": "정답 해설 (왜 이것이 정답인지, 미디어 리터러시 관점 포함)",
      "difficulty": "초급",
      "category": "팩트체크"
    }
  ]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // JSON 파싱 (```json ... ``` 블록도 처리)
  const cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "");
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI 응답에서 JSON을 파싱할 수 없습니다");
  }

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    title: parsed.title,
    description: parsed.description,
    grade,
    questions: parsed.questions.map((q: any, i: number) => ({
      ...q,
      id: `q-${Date.now()}-${i}`,
      relatedArticle: issue.articles[0]
        ? {
            title: issue.articles[0].title,
            source: issue.articles[0].source,
            url: issue.articles[0].url,
          }
        : { title: issue.topic, source: "뉴스리터AI", url: "" },
    })),
    generatedAt: new Date().toISOString(),
  };
}

export async function generateDiscussionTopic(
  issue: TodayIssue,
  grade: "초등" | "중등" | "고등" = "중등"
): Promise<{
  topic: string;
  background: string;
  proPoints: string[];
  conPoints: string[];
  thinkingQuestions: string[];
}> {
  const prompt = `당신은 미디어 리터러시 토론 수업 설계 전문가입니다.

## 오늘의 이슈: ${issue.topic}
관련 기사: ${issue.articles.map((a) => `[${a.source}] ${a.title}`).join(", ")}

${grade} 학생 대상 토론 주제를 하나 만들어주세요.

JSON만 출력:
{
  "topic": "토론 주제 (질문 형태)",
  "background": "배경 설명 (3~4문장)",
  "proPoints": ["찬성측 논거1", "찬성측 논거2", "찬성측 논거3"],
  "conPoints": ["반대측 논거1", "반대측 논거2", "반대측 논거3"],
  "thinkingQuestions": ["생각해볼 질문1", "생각해볼 질문2"]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "");
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("JSON 파싱 실패");

  return JSON.parse(jsonMatch[0]);
}
