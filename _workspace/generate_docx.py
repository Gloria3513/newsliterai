#!/usr/bin/env python3
"""NewsLiterAI 사업계획서 Word 문서 생성기"""

from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
import os

doc = Document()

# ── 기본 스타일 설정 ──
style = doc.styles['Normal']
font = style.font
font.name = '맑은 고딕'
font.size = Pt(14)
style.element.rPr.rFonts.set(qn('w:eastAsia'), '맑은 고딕')

# 표 스타일용 함수
def set_cell_font(cell, text, size=10, bold=False, align=WD_ALIGN_PARAGRAPH.LEFT):
    cell.text = ''
    p = cell.paragraphs[0]
    p.alignment = align
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.name = '맑은 고딕'
    run.font.bold = bold
    run.element.rPr.rFonts.set(qn('w:eastAsia'), '맑은 고딕')

def add_heading_styled(text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.name = '맑은 고딕'
        run.element.rPr.rFonts.set(qn('w:eastAsia'), '맑은 고딕')
    return h

def add_para(text, size=14, bold=False, align=WD_ALIGN_PARAGRAPH.LEFT, space_after=6):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_after = Pt(space_after)
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.name = '맑은 고딕'
    run.font.bold = bold
    run.element.rPr.rFonts.set(qn('w:eastAsia'), '맑은 고딕')
    return p

def add_table(headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    # 헤더
    for i, h in enumerate(headers):
        set_cell_font(table.rows[0].cells[i], h, size=10, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        shading = table.rows[0].cells[i]._element.get_or_add_tcPr()
        bg = shading.makeelement(qn('w:shd'), {
            qn('w:fill'): '2B6CB0',
            qn('w:val'): 'clear'
        })
        shading.append(bg)
        for run in table.rows[0].cells[i].paragraphs[0].runs:
            run.font.color.rgb = RGBColor(255, 255, 255)
    # 데이터
    for r_idx, row in enumerate(rows):
        for c_idx, val in enumerate(row):
            align = WD_ALIGN_PARAGRAPH.CENTER if c_idx > 0 and len(str(val)) < 20 else WD_ALIGN_PARAGRAPH.LEFT
            set_cell_font(table.rows[r_idx + 1].cells[c_idx], str(val), size=10, align=align)
    doc.add_paragraph()  # 표 후 간격
    return table


# ═══════════════════════════════════════════
# 표지
# ═══════════════════════════════════════════
doc.add_paragraph()
doc.add_paragraph()
add_para('2026년 미디어 스타트업 지원사업', size=28, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=12)
add_para('사 업 계 획 서', size=36, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=24)
doc.add_paragraph()
add_para('NewsLiterAI (뉴스리터AI)', size=22, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=8)
add_para('AI 기반 뉴스 미디어 리터러시 교육 플랫폼', size=16, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=24)
doc.add_paragraph()
doc.add_paragraph()
add_para('[기업명]', size=14, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
add_para('대표자: [기입필요]', size=14, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
add_para('2026년 4월', size=14, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
doc.add_page_break()


# ═══════════════════════════════════════════
# ① 문제인식 (Problem) — 20점
# ═══════════════════════════════════════════
add_heading_styled('① 문제인식 (Problem)', level=1)

add_heading_styled('1-1. 아이디어 개발동기 및 목적 (10점)', level=2)

add_para('■ 문제 정의', size=14, bold=True, space_after=4)
add_para(
    '디지털 미디어 환경에서 가짜뉴스와 허위정보가 급증하고 있으나, 청소년을 대상으로 한 '
    '체계적인 미디어 리터러시 교육 도구는 부재하다. 한국언론진흥재단 \'2024 미디어 이용 조사\'에 따르면 '
    '국민 70%가 가짜뉴스를 심각한 사회 문제로 인식하고 있으며, 특히 10대의 SNS 기반 뉴스 소비 비율이 '
    '80%를 넘어서면서 뉴스의 사실 여부를 판별하는 교육이 시급해졌다.', size=14
)

add_para('■ 기존 교육의 한계', size=14, bold=True, space_after=4)
add_para(
    '현재 미디어 리터러시 교육은 PDF 교재, 일회성 강연, 교사 수동 출제 워크시트에 의존하고 있다. '
    '이러한 방식은 (1) 실시간 뉴스를 반영하지 못하고, (2) 학년별 맞춤이 불가하며, (3) 개별 학생의 '
    '취약 영역을 진단할 수 없다는 구조적 한계를 갖는다.', size=14
)

add_para('■ NewsLiterAI의 해법', size=14, bold=True, space_after=4)
add_para(
    'NewsLiterAI는 한국언론진흥재단의 빅카인즈 뉴스빅데이터 API와 Google Gemini AI를 결합하여, '
    '매일 실시간 뉴스를 기반으로 학년별 맞춤형 미디어 리터러시 퀴즈를 자동 생성하는 교육 플랫폼이다. '
    '교사는 별도의 교재 제작 없이 학급 단위로 미디어 리터러시 수업을 운영할 수 있으며, '
    '학생은 팩트체크·미디어분석·비판적사고·정보판별 4개 영역에 대한 역량을 진단받을 수 있다.', size=14
)

add_heading_styled('1-2. 공익적(사회적 가치)·산업적 기대 효과 (10점)', level=2)

add_para('■ 공익적 효과', size=14, bold=True, space_after=4)
add_para(
    '• 청소년 미디어 리터러시 역량 강화: 가짜뉴스 판별, 비판적 뉴스 읽기 등 민주시민 역량 함양\n'
    '• 교육 형평성 제고: 지역·학교 규모와 무관하게 동일한 AI 기반 교육 제공으로 정보 격차 해소\n'
    '• 건전한 뉴스 소비 문화 조성: 뉴스 콘텐츠에 대한 비판적 이해력을 높여 허위정보 대응 사회 인프라 구축', size=14
)

add_para('■ 산업적 효과', size=14, bold=True, space_after=4)
add_para(
    '• 뉴스 콘텐츠 활용 가치 제고: 뉴스가 단순 소비 대상이 아닌 교육 콘텐츠로 재탄생하는 새로운 활용 생태계 구축\n'
    '• 뉴스빅데이터 산업 확장: 빅카인즈 API의 교육 분야 활용 사례를 창출하여 B2B 활용 시장 개척\n'
    '• 고용 창출: 직접 고용 8명, 간접 고용 약 15명 (3년 내)', size=14
)

add_para('■ 정책 부합성', size=14, bold=True, space_after=4)
add_table(
    ['정부 정책', '연계 내용'],
    [
        ['교육부 2022 개정 교육과정 \'디지털 소양\'', '범교과 학습주제에 직접 활용 가능한 플랫폼'],
        ['방통위 미디어 리터러시 교육 종합계획', 'AI 기반 학교 미디어 교육 확대 정책에 부합'],
        ['한국언론진흥재단 뉴스 콘텐츠 활용 가치 제고', '빅카인즈 뉴스빅데이터의 교육적 활용이라는 새로운 가치 창출'],
        ['국가 AI 전략 - AI 기반 교육 혁신', 'AI 디지털교과서 도입 흐름에 부합하는 개인화 교육 서비스'],
    ]
)
doc.add_page_break()


# ═══════════════════════════════════════════
# ② 실현가능성 (Solution) — 35점
# ═══════════════════════════════════════════
add_heading_styled('② 실현가능성 (Solution)', level=1)

add_heading_styled('2-1. 사업화 전략 및 비즈니스 모델의 타당성 (15점)', level=2)

add_para('■ 수익 모델 (3-Tier SaaS)', size=14, bold=True, space_after=4)
add_table(
    ['상품', '대상', '가격', '과금 방식'],
    [
        ['Free', '개인 교사/학생', '0원', '월 5회 퀴즈, 1개 학급'],
        ['School', '학교 단위', '월 9만원 (연 99만원)', '무제한 퀴즈, 30개 학급'],
        ['District', '교육청', '연 1,500~3,000만원', '관할 전체 학교, 관리 대시보드'],
    ]
)

add_para('■ Go-to-Market 전략', size=14, bold=True, space_after=4)
add_para(
    '1단계 (사업기간 내 2026.5~10): 교사 커뮤니티(인디스쿨, 참쌤스쿨) 바이럴로 파일럿 학교 20교 모집, '
    'Freemium 기반 유료 전환 유도\n'
    '2단계 (2027): 교육청 미디어 리터러시 사업 수탁 2건, 나라장터 등록, 재단 미디어 교육 사업 연계\n'
    '3단계 (2028~): API 라이선스 공개, B2C 학부모 대상 서비스 출시', size=14
)

add_para('■ 경쟁 분석', size=14, bold=True, space_after=4)
add_table(
    ['경쟁사/제품', '특징', '한계', 'NewsLiterAI 우위'],
    [
        ['한국언론진흥재단 수업자료', 'PDF/PPT 정적 교육자료', '실시간성 없음, 상호작용 불가', 'AI 기반 실시간 퀴즈 자동 생성'],
        ['미디어온 (방통위)', '미디어 교육 포털', '강의 중심, 개인화 미지원', '학급 단위 운영, 학년별 맞춤'],
        ['클래스팅/EBS', '범용 LMS', '미디어 리터러시 특화 부재', '뉴스빅데이터 기반 콘텐츠 자동 생성'],
    ]
)
add_para('핵심 차별점: "AI + 뉴스빅데이터 + 미디어 리터러시 교육"을 결합한 서비스는 현재 시장에 부재하다.', size=14, bold=True)


add_heading_styled('2-2. 개발 기술의 구체성 및 사업화 가능성 (10점)', level=2)

add_para('■ 시스템 아키텍처', size=14, bold=True, space_after=4)
add_para(
    '빅카인즈 API 12종 → BigKindsProvider(NewsProvider 인터페이스 구현) → '
    'Gemini 2.5 Flash AI 퀴즈 생성 엔진(프롬프트 컨텍스트로 뉴스 데이터 공급) → '
    'Next.js 프론트엔드(교사 대시보드 + 학생 퀴즈 화면) ↔ Supabase(사용자/학급/성취도 DB)', size=14
)

add_para('■ 핵심 기술 요소', size=14, bold=True, space_after=4)
add_para(
    '1. 빅카인즈 API 데이터 파이프라인: Provider 패턴(Strategy Pattern) 설계로 기존 RSS/GNews에서 '
    '빅카인즈로 모듈 교체만으로 전환 가능. 본문 200자 제한 준수, LLM 학습용 사용 금지 정책 반영.\n'
    '2. Gemini 기반 AI 퀴즈 자동 생성: 오늘의 이슈(/issue_ranking) → 연관어(/word_cloud) → '
    '특성 추출(/feature) → 학년별 맞춤 4지선다 퀴즈 5문항 + 토론 주제 자동 생성.\n'
    '3. 개인화 학습 분석: Supabase 기반 학생별 영역별 정답률 추적, 취약 영역 가중 출제.', size=14
)

add_para('■ 기술 현황 (MVP 보유)', size=14, bold=True, space_after=4)
add_table(
    ['기술 요소', '현재 상태', '사업 기간 내 계획'],
    [
        ['Next.js 16 웹앱', '구현 완료', '빅카인즈 연동 UI 추가'],
        ['Gemini 2.5 Flash 퀴즈 생성', '구현 완료', '빅카인즈 메타데이터 활용 고도화'],
        ['NewsProvider 인터페이스', '구현 완료', 'BigKindsProvider 추가 구현'],
        ['Supabase DB/Auth', '구현 완료', '학습 분석 테이블 확장'],
        ['교사 대시보드', '구현 완료', '학급 리포트 차트 추가'],
    ]
)


add_heading_styled('2-3. 뉴스콘텐츠 활용 정도 (10점)', level=2)

add_para('■ 빅카인즈 API 12종 활용 매핑', size=14, bold=True, space_after=4)
add_table(
    ['API', 'NewsLiterAI 활용 방안', '활용 빈도'],
    [
        ['오늘의 이슈 (/issue_ranking)', '토픽랭크 기반 주요 이슈 → 퀴즈 주제 자동 선정', '매일'],
        ['연관어 분석 (/word_cloud)', '이슈 키워드 연관어 → 퀴즈 보기 및 오답 생성', '퀴즈 생성 시'],
        ['키워드 트렌드 (/time_line)', '보도량 추이 → 미디어 리터러시 교육 콘텐츠', '주간 리포트'],
        ['뉴스 인용문 (/search/quotation)', '인물 발언 추출 → 팩트체크 퀴즈', '퀴즈 생성 시'],
        ['특성 추출 (/feature)', '키워드 중요도 → 퀴즈 난이도 자동 조절', '퀴즈 생성 시'],
        ['뉴스 검색 (/search/news)', '키워드 기반 뉴스 수집, 원본 기사 조회', '매일'],
        ['인기검색어 (/query_rank)', '인기 검색 키워드 → 학생 관심 이슈 파악', '매일'],
        ['오늘의 키워드 (/today_category_keyword)', '분야별 핵심 키워드 → 카테고리별 퀴즈', '매일'],
        ['키워드 추출 (/keyword)', '핵심 키워드 추출 → 학습 키워드 제시', '퀴즈 생성 시'],
        ['TopN 키워드 (/topn_keyword)', '최다 언급 키워드 → 주간/월간 리포트', '주간/월간'],
    ]
)

add_para(
    '빅카인즈 API 제약 사항 준수: 뉴스 본문 200자 제한, 1일 86,000건 호출 제한, LLM 학습용 사용 금지 정책을 '
    '준수하여 뉴스 데이터를 Gemini의 프롬프트 컨텍스트로만 공급하고, 메타데이터(키워드, 연관어, 특성, 인용문) '
    '중심으로 교육 콘텐츠를 생성한다.', size=14
)
doc.add_page_break()


# ═══════════════════════════════════════════
# ③ 성장전략 (Scale-up) — 25점
# ═══════════════════════════════════════════
add_heading_styled('③ 성장전략 (Scale-up)', level=1)

add_heading_styled('3-1. 시장분석 및 성장 전략 (15점)', level=2)

add_para('■ 목표 시장 규모', size=14, bold=True, space_after=4)
add_table(
    ['구분', '국내', '글로벌', '출처'],
    [
        ['TAM (에듀테크)', '약 10조원 (2026)', '약 4,000억$', 'KERIS, HolonIQ'],
        ['SAM (K-12 디지털교육 + 미디어리터러시)', '약 1.2조원', '약 180억$', 'KISTEP, Grand View Research'],
        ['SOM (사업 종료 시점)', '약 50억원', '-', '자체 추정'],
    ]
)

add_para('■ 시장 성장 트렌드', size=14, bold=True, space_after=4)
add_para(
    '• 미디어 리터러시 교육 수요 급증: 가짜뉴스 + 딥페이크 확산으로 교육 시급성 증대\n'
    '• 디지털 리터러시 교육 의무화: 2022 개정 교육과정 \'디지털 소양\' 범교과 지정\n'
    '• AI 기반 교육 대세화: AI 디지털교과서 도입(2025~), AI 보조교사 시범사업 등', size=14
)

add_para('■ 매출 계획 (Bottom-Up)', size=14, bold=True, space_after=4)
add_table(
    ['항목', 'Y1 (2027)', 'Y2 (2028)', 'Y3 (2029)'],
    [
        ['B2B 유료 학교', '90교', '350교', '900교'],
        ['B2B 매출', '8,910만원', '3.47억원', '8.91억원'],
        ['B2G 교육청 계약', '2건', '5건', '8건'],
        ['B2G 매출', '4,000만원', '1.25억원', '2.4억원'],
        ['B2C 유료 사용자', '200명', '1,000명', '3,000명'],
        ['B2C 매출', '2,376만원', '1.19억원', '3.56억원'],
        ['총 매출', '약 1.53억원', '약 5.91억원', '약 14.87억원'],
    ]
)
add_para('사업 종료 후 3년 내 누적 매출: 약 22.3억원', size=14, bold=True)


add_heading_styled('3-2. 사업비 집행계획 (10점)', level=2)

add_para('■ 총사업비 구조', size=14, bold=True, space_after=4)
add_table(
    ['구분', '금액 (만원)', '비율'],
    [
        ['지원금', '3,000', '90%'],
        ['자부담', '334', '10%'],
        ['총사업비', '3,334', '100%'],
    ]
)

add_para('■ 비목별 편성', size=14, bold=True, space_after=4)
add_table(
    ['비목', '지원금 (만원)', '자부담 (만원)', '합계 (만원)', '비율'],
    [
        ['인건비', '2,000', '-', '2,000', '59.99%'],
        ['외주용역비', '700', '-', '700', '20.99%'],
        ['장비임차비', '300', '-', '300', '9.00%'],
        ['회계검증비', '-', '33.4', '33.4', '1.00%'],
        ['기타 자부담', '-', '300.6', '300.6', '9.02%'],
        ['합계', '3,000', '334', '3,334', '100%'],
    ]
)

add_para('■ 월별 집행 계획 (지원금)', size=14, bold=True, space_after=4)
add_table(
    ['비목', '5월', '6월', '7월', '8월', '9월', '10월', '합계'],
    [
        ['인건비', '400', '400', '400', '400', '400', '-', '2,000'],
        ['외주용역비', '0', '180', '150', '120', '150', '100', '700'],
        ['장비임차비', '41', '41', '41', '51', '61', '65', '300'],
        ['월 합계', '441', '621', '591', '571', '611', '165', '3,000'],
    ]
)
add_para(
    '지원금 분할 지급: 1차 2,100만원(70%, 5월) / 2차 900만원(30%, 중간보고 후 8월). '
    '5~7월 누적 집행 1,653만원으로 1차 지급금 내에서 운용.', size=14
)

add_para('■ 추진 일정 (6개월)', size=14, bold=True, space_after=4)
add_table(
    ['세부 과제', '5월', '6월', '7월', '8월', '9월', '10월'],
    [
        ['BigKindsProvider 개발', '●', '●', '', '', '', ''],
        ['뉴스 데이터 파이프라인 구축', '', '●', '●', '', '', ''],
        ['AI 퀴즈 엔진 고도화', '', '', '●', '●', '', ''],
        ['개인화 학습 분석 알고리즘', '', '', '', '●', '●', ''],
        ['교사 대시보드/리포트 고도화', '', '', '', '', '●', ''],
        ['파일럿 운영 (20교)', '', '', '', '', '●', '●'],
        ['베타 오픈 및 성과 측정', '', '', '', '', '', '●'],
    ]
)
doc.add_page_break()


# ═══════════════════════════════════════════
# ④ 팀 구성 (Team) — 20점
# ═══════════════════════════════════════════
add_heading_styled('④ 팀 구성 (Team)', level=1)

add_heading_styled('4-1. 참가사 보유역량 (15점)', level=2)

add_para('■ 대표자 프로필', size=14, bold=True, space_after=4)
add_table(
    ['항목', '내용'],
    [
        ['성명', '[기입필요]'],
        ['학력', '[기입필요]'],
        ['경력', '[기입필요] (예: AI/SW 개발 경력, 교육 분야 경험 등)'],
        ['핵심 역량', '[기입필요] (예: 풀스택 개발, AI 서비스 기획 등)'],
    ]
)

add_para('■ 참여 인력 구성', size=14, bold=True, space_after=4)
add_table(
    ['구분', '직무', '주요 역할', '참여율', '기간'],
    [
        ['대표자(총괄)', 'PM/기획', '프로젝트 총괄, 사업 관리, 교육기관 네트워킹', '100%', '6개월'],
        ['연구원A', '응용SW개발자', '빅카인즈 API 연동, AI 퀴즈 엔진, Next.js 개발', '100%', '5개월'],
        ['[추가 채용 예정]', '[기입필요]', '[기입필요]', '-', '-'],
    ]
)

add_para('■ MVP 보유 현황', size=14, bold=True, space_after=4)
add_para(
    '현재 Next.js 기반 웹 애플리케이션이 작동 중이며, 다음 기능이 구현 완료되어 있다:\n'
    '• AI 퀴즈 자동 생성 (Gemini 2.5 Flash 기반, 학년별 맞춤)\n'
    '• 교사 대시보드 (학급 생성/관리, 참여코드, 성취도 분석)\n'
    '• 학생 퀴즈 페이지 (풀기, 결과 확인, 해설 제공)\n'
    '• 인증 시스템 (교사/학생 역할 분리)\n'
    '• Supabase 기반 데이터베이스 및 인증\n'
    '→ 선정 즉시 빅카인즈 API 연동에 착수할 수 있어, 2차 PT심사에서 실제 서비스 시연이 가능하다.', size=14
)


add_heading_styled('4-2. 신규 인력 채용 의지 및 계획 (5점)', level=2)

add_para(
    '■ 채용 계획\n'
    '• 사업기간 내 (2026.5~10): 응용SW개발자 1명 (빅카인즈 API 연동 및 AI 엔진 개발 전담)\n'
    '• 사업기간 후 (2027): 콘텐츠 기획자 1명, 마케팅/영업 1명 추가 채용 예정\n'
    '• 3년 내 직접 고용 8명 목표 (개발 3, 콘텐츠 2, 마케팅/영업 2, 운영 1)', size=14
)

add_para(
    '■ 인력 확보 전략\n'
    '• 개발자: 스타트업 특화 채용 플랫폼 (원티드, 로켓펀치) 활용\n'
    '• 교육 전문가: 미디어 리터러시 교육 네트워크 및 교사 커뮤니티를 통한 자문위원 위촉\n'
    '• 재단 멘토링 프로그램 적극 활용: IR, 마케팅, 기술, 법률 분야 심화 교육 참여', size=14
)
doc.add_page_break()


# ═══════════════════════════════════════════
# ⑤ 기타
# ═══════════════════════════════════════════
add_heading_styled('⑤ 기타', level=1)

add_para('■ 빅카인즈 API 활용 계획 상세', size=14, bold=True, space_after=4)
add_para(
    '빅카인즈 API는 NewsLiterAI의 핵심 데이터 인프라로, 단순 뉴스 검색을 넘어 '
    '교육 콘텐츠 자동 생성의 입력 데이터로 활용한다. 특히 오늘의 이슈, 연관어 분석, 뉴스 인용문, '
    '특성 추출 등 분석형 API를 적극 활용하여 빅카인즈의 부가가치를 극대화한다.\n\n'
    '저작권 정책(본문 200자 제한)을 준수하며, LLM 학습용 사용을 금지하는 정책에 따라 '
    '뉴스 데이터는 Gemini AI의 프롬프트 컨텍스트(실시간 추론)로만 활용한다.', size=14
)

add_para('■ 지식재산권 확보 계획', size=14, bold=True, space_after=4)
add_para(
    '• AI 기반 뉴스 미디어 리터러시 퀴즈 자동 생성 방법론: 특허 출원 검토 (2026 하반기)\n'
    '• NewsLiterAI 상표 등록 (사업기간 내)\n'
    '• 소프트웨어 저작권 등록 (사업 종료 전)', size=14
)

add_para('■ 결과보고회 계획', size=14, bold=True, space_after=4)
add_para(
    '• 10월 31일까지 완성된 시제품(웹앱) 및 뉴스데이터 활용 보고서 제출\n'
    '• 11월 결과보고회에서 서비스 시연 및 파일럿 운영 성과(교사/학생 만족도, 학습 효과) 발표\n'
    '• 빅카인즈 API 활용 사례로서 재단 홍보 채널에 소개 가능', size=14
)


# ── 저장 ──
output_path = '/Users/jojin-yeong/newsliterai/_workspace/NewsLiterAI_사업계획서.docx'
doc.save(output_path)
print(f'저장 완료: {output_path}')
