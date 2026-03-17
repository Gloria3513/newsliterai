"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function StudentPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");
  const [joinSuccess, setJoinSuccess] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (!authLoading && user?.role === "teacher") router.push("/dashboard");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.role === "student") fetchData();
  }, [user]);

  const fetchData = async () => {
    const res = await fetch("/api/dashboard");
    const d = await res.json();
    setData(d);
    setLoading(false);
  };

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setJoinError("");
    setJoinSuccess("");

    const res = await fetch("/api/classes/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joinCode }),
    });
    const d = await res.json();

    if (d.error) {
      setJoinError(d.error);
    } else {
      setJoinSuccess(`"${d.class.name}" 학급에 참여했습니다!`);
      setJoinCode("");
      fetchData();
    }
    setJoining(false);
  };

  if (authLoading || loading || !user) {
    return <div className="p-8 text-center text-gray-400">로딩 중...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">내 학습</h1>
          <p className="text-sm text-gray-500 mt-1">{user.name}님, 오늘도 화이팅!</p>
        </div>
        <Link
          href="/"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          오늘의 뉴스 퀴즈
        </Link>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">풀은 퀴즈</p>
          <p className="text-2xl font-bold text-gray-900">{data?.stats?.totalQuizzes || 0}개</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">평균 정답률</p>
          <p className="text-2xl font-bold text-gray-900">{data?.stats?.avgScore || 0}%</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">참여 학급</p>
          <p className="text-2xl font-bold text-gray-900">{data?.stats?.classCount || 0}개</p>
        </div>
      </div>

      {/* 학급 참여 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">학급 참여하기</h2>
        <form onSubmit={handleJoinClass} className="flex gap-3">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="참여 코드 입력 (예: ABC123)"
            maxLength={6}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={joining || joinCode.length < 4}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300"
          >
            {joining ? "참여 중..." : "참여"}
          </button>
        </form>
        {joinError && <p className="text-sm text-red-600 mt-2">{joinError}</p>}
        {joinSuccess && <p className="text-sm text-green-600 mt-2">{joinSuccess}</p>}
      </div>

      {/* 내 학급 목록 */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">내 학급</h2>
        {data?.classes?.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
            참여한 학급이 없습니다. 선생님에게 참여 코드를 받아 입력하세요.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data?.classes?.map((cls: any) => (
              <div key={cls.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900">{cls.name}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {cls.teacher_name} 선생님 · {cls.grade}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 최근 결과 */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">최근 퀴즈 결과</h2>
        {data?.recentResults?.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
            아직 풀은 퀴즈가 없습니다. 오늘의 뉴스 퀴즈를 풀어보세요!
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {data?.recentResults?.map((r: any, i: number) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{r.quiz_title}</p>
                  <p className="text-xs text-gray-500">
                    #{r.topic} · {new Date(r.completed_at).toLocaleDateString("ko-KR")}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`text-lg font-bold ${(r.score / r.total) >= 0.6 ? "text-green-600" : "text-orange-600"}`}>
                    {Math.round((r.score / r.total) * 100)}%
                  </span>
                  <p className="text-xs text-gray-400">{r.score}/{r.total}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
