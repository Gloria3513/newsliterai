"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    passwordConfirm: "",
    name: "",
    role: "" as "teacher" | "student" | "",
    school: "",
    grade: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.role) { setError("교사 또는 학생을 선택해주세요"); return; }
    if (form.password.length < 6) { setError("비밀번호는 6자 이상이어야 합니다"); return; }
    if (form.password !== form.passwordConfirm) { setError("비밀번호가 일치하지 않습니다"); return; }

    setLoading(true);
    const result = await signup({
      email: form.email,
      password: form.password,
      name: form.name,
      role: form.role as "teacher" | "student",
      school: form.school,
      grade: form.grade,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push(form.role === "teacher" ? "/dashboard" : "/student");
    }
  };

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md animate-scale-in">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-500/20">
            <span className="text-white font-bold text-2xl">N</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">회원가입</h1>
          <p className="text-sm text-slate-500 mt-1">NewsIQ와 함께 미디어 리터러시를 진단하세요</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/60 p-8 space-y-5 shadow-sm">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* 역할 선택 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">가입 유형</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => update("role", "teacher")}
                className={`p-4 rounded-xl border-2 text-center transition-all duration-200 cursor-pointer ${
                  form.role === "teacher"
                    ? "border-teal-500 bg-teal-50 shadow-md shadow-teal-500/10"
                    : "border-slate-200 hover:border-teal-300"
                }`}
              >
                <div className="text-3xl mb-2">👩‍🏫</div>
                <div className="text-sm font-bold text-slate-900">교사</div>
                <div className="text-xs text-slate-400">퀴즈 생성 · 학급 관리</div>
              </button>
              <button
                type="button"
                onClick={() => update("role", "student")}
                className={`p-4 rounded-xl border-2 text-center transition-all duration-200 cursor-pointer ${
                  form.role === "student"
                    ? "border-cyan-500 bg-cyan-50 shadow-md shadow-cyan-500/10"
                    : "border-slate-200 hover:border-cyan-300"
                }`}
              >
                <div className="text-3xl mb-2">🧑‍🎓</div>
                <div className="text-sm font-bold text-slate-900">학생</div>
                <div className="text-xs text-slate-400">퀴즈 풀기 · 진단</div>
              </button>
            </div>
          </div>

          <Input label="이름" value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="홍길동" />
          <Input label="이메일" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required placeholder="example@school.ac.kr" />
          <Input label="비밀번호" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required placeholder="6자 이상" />
          <Input label="비밀번호 확인" type="password" value={form.passwordConfirm} onChange={(e) => update("passwordConfirm", e.target.value)} required />
          <Input label="학교명 (선택)" value={form.school} onChange={(e) => update("school", e.target.value)} placeholder="OO학교" />

          {form.role === "student" && (
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">학년</label>
              <select
                value={form.grade}
                onChange={(e) => update("grade", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              >
                <option value="">선택</option>
                <option value="초4">초등 4학년</option>
                <option value="초5">초등 5학년</option>
                <option value="초6">초등 6학년</option>
                <option value="중1">중학 1학년</option>
                <option value="중2">중학 2학년</option>
                <option value="중3">중학 3학년</option>
                <option value="고1">고등 1학년</option>
                <option value="고2">고등 2학년</option>
                <option value="고3">고등 3학년</option>
              </select>
            </div>
          )}

          <Button type="submit" fullWidth loading={loading} disabled={!form.role}>
            {loading ? "가입 중..." : "가입하기"}
          </Button>

          <p className="text-center text-sm text-slate-500">
            이미 계정이 있으신가요?{" "}
            <Link href="/login" className="text-teal-600 hover:underline font-medium">
              로그인
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
