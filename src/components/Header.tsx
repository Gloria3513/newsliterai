"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthContext";

export default function Header() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900">
            뉴스리터<span className="text-blue-600">AI</span>
          </h1>
          <span className="text-xs text-gray-400 hidden sm:inline">
            뉴스로 배우는 미디어 리터러시
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          {loading ? (
            <div className="w-20 h-8 bg-gray-100 rounded animate-pulse" />
          ) : user ? (
            <>
              <Link
                href={user.role === "teacher" ? "/dashboard" : "/student"}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                {user.role === "teacher" ? "대시보드" : "내 학습"}
              </Link>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mr-1 ${
                    user.role === "teacher"
                      ? "bg-green-100 text-green-700"
                      : "bg-blue-100 text-blue-700"
                  }`}>
                    {user.role === "teacher" ? "교사" : "학생"}
                  </span>
                  {user.name}
                </span>
                <button
                  onClick={logout}
                  className="text-sm text-gray-400 hover:text-red-500"
                >
                  로그아웃
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                로그인
              </Link>
              <Link
                href="/signup"
                className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                회원가입
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
