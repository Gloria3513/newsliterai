"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateClass, setShowCreateClass] = useState(false);
  const [newClass, setNewClass] = useState({ name: "", grade: "중등", school: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (!authLoading && user?.role !== "teacher") router.push("/student");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.role === "teacher") fetchDashboard();
  }, [user]);

  const fetchDashboard = async () => {
    const res = await fetch("/api/dashboard");
    const d = await res.json();
    setData(d);
    setLoading(false);
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClass),
    });
    setShowCreateClass(false);
    setNewClass({ name: "", grade: "중등", school: "" });
    setCreating(false);
    fetchDashboard();
  };

  if (authLoading || loading || !user) {
    return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">교사 대시보드</h1>
          <p className="text-sm text-gray-500 mt-1">{user.name} 선생님, 안녕하세요!</p>
        </div>
        <Link
          href="/"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          새 퀴즈 만들기
        </Link>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "학급 수", value: data?.stats?.classCount || 0, color: "blue" },
          { label: "학생 수", value: data?.stats?.studentCount || 0, color: "green" },
          { label: "출제 퀴즈", value: data?.stats?.quizCount || 0, color: "purple" },
          { label: "평균 정답률", value: `${data?.stats?.avgScore || 0}%`, color: "orange" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* 학급 관리 */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">내 학급</h2>
          <button
            onClick={() => setShowCreateClass(true)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + 학급 만들기
          </button>
        </div>

        {showCreateClass && (
          <form onSubmit={handleCreateClass} className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">학급명</label>
                <input
                  type="text"
                  value={newClass.name}
                  onChange={(e) => setNewClass((p) => ({ ...p, name: e.target.value }))}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="예: 6-2반 미디어리터러시"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">학년군</label>
                <select
                  value={newClass.grade}
                  onChange={(e) => setNewClass((p) => ({ ...p, grade: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="초등">초등</option>
                  <option value="중등">중등</option>
                  <option value="고등">고등</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">학교명</label>
                <input
                  type="text"
                  value={newClass.school}
                  onChange={(e) => setNewClass((p) => ({ ...p, school: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="(선택)"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowCreateClass(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={creating}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300"
              >
                {creating ? "생성 중..." : "학급 생성"}
              </button>
            </div>
          </form>
        )}

        {data?.classes?.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            아직 생성한 학급이 없습니다. 학급을 만들어보세요!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data?.classes?.map((cls: any) => (
              <Link
                key={cls.id}
                href={`/dashboard/classes?id=${cls.id}`}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold text-gray-900">{cls.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{cls.grade} · {cls.school || "학교 미지정"}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-gray-400">학생 {cls.student_count}명</span>
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-mono">
                    참여코드: {cls.join_code}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 최근 퀴즈 */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">최근 출제 퀴즈</h2>
        {data?.recentQuizzes?.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            아직 출제한 퀴즈가 없습니다. 오늘의 뉴스 이슈로 퀴즈를 만들어보세요!
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {data?.recentQuizzes?.map((q: any) => (
              <div key={q.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{q.title}</p>
                  <p className="text-sm text-gray-500">
                    #{q.topic} · {q.grade} · {q.questions.length}문제
                  </p>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(q.created_at).toLocaleDateString("ko-KR")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
