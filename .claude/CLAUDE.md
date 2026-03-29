# NewsLiterAI — 미디어스타트업 지원사업 사업계획서

## 프로젝트 정보

- **프로젝트명**: NewsLiterAI (뉴스리터AI)
- **지원사업**: 미디어스타트업 지원사업
- **신청 금액**: 3,000만원
- **마감일**: 2026-04-03 (D-4)
- **기술 스택**: Next.js 기반 웹앱

## 에이전트 팀 (5명)

| 에이전트 | 역할 |
|---------|------|
| announcement-analyst | 공고 요건 분석, 평가 기준, 자격요건 |
| tech-writer | 기술성 파트 (AI/NLP 기술, 차별성, 구현방안) |
| biz-writer | 사업성 파트 (시장성, 사업화 전략, 매출 계획) |
| budget-planner | 예산 편성 (3,000만원 비목별 편성) |
| submission-reviewer | 교차 검증, 감점 방지, 제출 체크리스트 |

## 확장 스킬

| 스킬 | 용도 |
|------|------|
| `/gov-funding-plan` | 오케스트레이터 — 팀 조율, 워크플로우 |
| `/budget-standard-checker` | 비목별 편성 기준, 인건비/장비/간접비 규정 |
| `/scoring-optimizer` | 평가 항목별 고득점 전략, 감점 방지, 키워드 분석 |

## 사용법

- "사업계획서 써줘" → 5명 전원 풀 파이프라인
- "기술성만 써줘" → 공고분석 + 기술성 + 검증
- "예산만 편성해줘" → 공고분석 + 예산 + 검증
- "이 사업계획서 검토해줘" → 검증자 단독

## 산출물

`_workspace/` 디렉토리에 저장:
- `00_input.md` — 입력 정리
- `01_announcement_analysis.md` — 공고 요건 분석
- `02_tech_proposal.md` — 기술성 파트
- `03_biz_proposal.md` — 사업성 파트
- `04_budget_plan.md` — 예산 편성 (3,000만원)
- `05_review_report.md` — 제출 검증 보고서
