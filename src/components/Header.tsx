"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center shadow-md shadow-teal-500/20">
            <span className="text-white font-bold text-sm">N</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-slate-900 leading-tight group-hover:text-teal-600 transition-colors">
              News<span className="text-teal-600">IQ</span>
            </span>
            <span className="text-[10px] text-slate-400 leading-tight hidden sm:block">
              미디어 리터러시 진단
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-3">
          {loading ? (
            <div className="w-20 h-8 skeleton" />
          ) : user ? (
            <>
              <Badge variant={user.role === "teacher" ? "teal" : "cyan"}>
                {user.role === "teacher" ? "교사" : "학생"}
              </Badge>
              <span className="text-sm font-medium text-slate-700 hidden sm:block">
                {user.name}
              </span>
              <Link
                href={user.role === "teacher" ? "/dashboard" : "/student"}
                className="text-sm text-slate-500 hover:text-teal-600 transition-colors"
              >
                대시보드
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                로그아웃
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">로그인</Button>
              </Link>
              <Link href="/signup">
                <Button variant="primary" size="sm">시작하기</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
