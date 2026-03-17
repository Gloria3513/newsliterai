"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function ClassDetailContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const classId = searchParams.get("id");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (classId) fetchClassDetail();
  }, [classId]);

  const fetchClassDetail = async () => {
    const res = await fetch(`/api/classes?id=${classId}`);
    const d = await res.json();
    setData(d);
    setLoading(false);
  };

  if (loading || !data) {
    return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  }

  const cls = data.class;
  const avgScore =
    data.results.length > 0
      ? Math.round(
          data.results.reduce(
            (sum: number, r: any) => sum + (r.score / r.total) * 100,
            0
          ) / data.results.length
        )
      : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700 mb-4 inline-block">
        ← 대시보드로 돌아가기
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {cls.grade} · {cls.school || "학교 미지정"}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-center">
          <p className="text-xs text-blue-600 mb-1">학생 참여 코드</p>
          <p className="text-xl font-mono font-bold text-blue-700">{cls.join_code}</p>
        </div>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">참여 학생</p>
          <p className="text-2xl font-bold text-gray-900">{data.students.length}명</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">출제 퀴즈</p>
          <p className="text-2xl font-bold text-gray-900">{data.quizzes.length}개</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">평균 정답률</p>
          <p className="text-2xl font-bold text-gray-900">{avgScore}%</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* 학생 목록 */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">참여 학생</h2>
          {data.students.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-400 text-sm">
              아직 참여한 학생이 없습니다.<br />
              참여 코드 <strong className="font-mono">{cls.join_code}</strong>를 학생들에게 공유하세요.
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {data.students.map((s: any) => (
                <div key={s.id} className="p-4 flex items-center justify-between">
                  <span className="font-medium text-gray-900">{s.name}</span>
                  <span className="text-xs text-gray-400">{s.email}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 최근 결과 */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4">최근 퀴즈 결과</h2>
          {data.results.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-gray-400 text-sm">
              아직 퀴즈 결과가 없습니다.
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {data.results.slice(0, 10).map((r: any, i: number) => (
                <div key={i} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{r.student_name}</p>
                    <p className="text-xs text-gray-500">{r.quiz_title}</p>
                  </div>
                  <span className={`font-bold ${(r.score / r.total) >= 0.6 ? "text-green-600" : "text-orange-600"}`}>
                    {r.score}/{r.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ClassDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-400">로딩 중...</div>}>
      <ClassDetailContent />
    </Suspense>
  );
}
