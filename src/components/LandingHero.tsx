"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

const DIAGNOSIS_AREAS = [
  { icon: "🔍", label: "사실과 의견 구별", desc: "기사에서 사실과 의견을 정확히 식별" },
  { icon: "📰", label: "출처 신뢰도 평가", desc: "정보의 출처와 신뢰성을 판단" },
  { icon: "⚖️", label: "편향 감지", desc: "미디어의 편향과 프레이밍을 인식" },
  { icon: "✅", label: "정보 검증 능력", desc: "정보의 진위를 확인하는 방법" },
  { icon: "🤝", label: "미디어 윤리", desc: "미디어 소비와 공유의 윤리" },
  { icon: "📊", label: "데이터 해석", desc: "통계와 수치를 올바르게 해석" },
];

const STEPS = [
  { num: "01", title: "뉴스 선택", desc: "오늘의 실시간 뉴스 이슈를 선택하세요" },
  { num: "02", title: "AI 퀴즈 풀기", desc: "AI가 생성한 10문제 진단 퀴즈를 풀어보세요" },
  { num: "03", title: "역량 진단", desc: "6가지 영역별 레이더 차트로 결과를 확인하세요" },
  { num: "04", title: "인증서 발급", desc: "디지털 인증서를 발급받고 공유하세요" },
];

export default function LandingHero() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-teal-500 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-cyan-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-sm mb-8">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              AI 기반 실시간 뉴스 진단
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              뉴스로 진단하는
              <br />
              나의{" "}
              <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                미디어 리터러시
              </span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              실제 뉴스 기사로 6가지 영역의 미디어 역량을 정밀 진단하고,
              <br className="hidden md:block" />
              디지털 인증서를 발급받으세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="text-base px-10 shadow-xl shadow-teal-500/30">
                  무료로 진단 시작하기
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost" size="lg" className="text-white/80 hover:text-white hover:bg-white/10">
                  이미 계정이 있으신가요?
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Areas */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              6가지 영역 정밀 진단
            </h2>
            <p className="text-slate-500 text-lg">
              AI가 실제 뉴스를 분석하여 미디어 리터러시 역량을 다각도로 측정합니다
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {DIAGNOSIS_AREAS.map((area) => (
              <div
                key={area.label}
                className="group p-6 rounded-2xl border border-slate-200/60 bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <span className="text-3xl mb-4 block">{area.icon}</span>
                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-teal-600 transition-colors">
                  {area.label}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              진단 과정
            </h2>
            <p className="text-slate-500 text-lg">
              간단한 4단계로 미디어 리터러시 역량을 확인하세요
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <div key={step.num} className="relative text-center">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-teal-300 to-transparent" />
                )}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white font-bold text-xl mb-4 shadow-lg shadow-teal-500/20">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-teal-600 to-cyan-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            지금 바로 시작하세요
          </h2>
          <p className="text-teal-100 text-lg mb-10 max-w-2xl mx-auto">
            교사, 학생, 누구나 무료로 미디어 리터러시 역량을 진단할 수 있습니다.
            <br />
            AI와 실시간 뉴스로 나의 미디어 역량을 확인해보세요.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-white text-teal-700 hover:bg-teal-50 shadow-xl px-10 text-base"
            >
              무료 회원가입
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-slate-900 text-center">
        <p className="text-sm text-slate-400">
          NewsIQ by{" "}
          <a href="https://smartact.kr" className="text-teal-400 hover:underline" target="_blank" rel="noopener noreferrer">
            SMARTACT
          </a>
          {" "}| 미디어 리터러시 진단 & 인증 플랫폼
        </p>
      </footer>
    </div>
  );
}
