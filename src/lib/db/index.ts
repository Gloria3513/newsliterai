import { createClient } from "@supabase/supabase-js";
import type {
  NewsIQUser,
  NewsIQClass,
  NewsIQQuiz,
  NewsIQQuizResult,
  NewsIQCertificate,
  AreaScores,
} from "@/lib/supabase/types";

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\\n/g, "").trim();
const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").replace(/\\n/g, "").trim();

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// ============ 사용자 ============

export async function createUser(user: {
  id: string;
  email: string;
  name: string;
  role: "teacher" | "student";
  school?: string;
  grade?: string;
}) {
  const { error } = await supabase.from("newsiq_users").insert({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    school: user.school || null,
    grade: user.grade || null,
  });
  if (error) throw error;
}

export async function getUserByEmail(email: string): Promise<NewsIQUser | null> {
  const { data } = await supabase
    .from("newsiq_users")
    .select("*")
    .eq("email", email)
    .single();
  return data;
}

export async function getUserById(id: string): Promise<NewsIQUser | null> {
  const { data } = await supabase
    .from("newsiq_users")
    .select("id, email, name, role, school, grade, created_at")
    .eq("id", id)
    .single();
  return data;
}

// ============ 학급 ============

export async function createClass(cls: {
  id: string;
  name: string;
  teacherId: string;
  joinCode: string;
  grade: string;
  school?: string;
}) {
  const { error } = await supabase.from("newsiq_classes").insert({
    id: cls.id,
    name: cls.name,
    teacher_id: cls.teacherId,
    join_code: cls.joinCode,
    grade: cls.grade,
    school: cls.school || null,
  });
  if (error) throw error;
}

export async function getClassesByTeacher(teacherId: string) {
  const { data: classes } = await supabase
    .from("newsiq_classes")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false });

  if (!classes) return [];

  const result = await Promise.all(
    classes.map(async (c) => {
      const { count } = await supabase
        .from("newsiq_class_students")
        .select("*", { count: "exact", head: true })
        .eq("class_id", c.id);
      return { ...c, student_count: count || 0 };
    })
  );
  return result;
}

export async function getClassByJoinCode(joinCode: string) {
  const { data } = await supabase
    .from("newsiq_classes")
    .select("*")
    .eq("join_code", joinCode)
    .single();
  return data;
}

export async function getClassById(id: string) {
  const { data } = await supabase
    .from("newsiq_classes")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function joinClass(classId: string, studentId: string) {
  await supabase.from("newsiq_class_students").upsert(
    { class_id: classId, student_id: studentId },
    { onConflict: "class_id,student_id" }
  );
}

export async function getStudentClasses(studentId: string) {
  const { data } = await supabase
    .from("newsiq_class_students")
    .select("class_id")
    .eq("student_id", studentId);

  if (!data || data.length === 0) return [];

  const classIds = data.map((d) => d.class_id);
  const { data: classes } = await supabase
    .from("newsiq_classes")
    .select("*, newsiq_users!newsiq_classes_teacher_id_fkey(name)")
    .in("id", classIds)
    .order("created_at", { ascending: false });

  return (classes || []).map((c: any) => ({
    ...c,
    teacher_name: c.newsiq_users?.name || "",
  }));
}

export async function getClassStudents(classId: string) {
  const { data } = await supabase
    .from("newsiq_class_students")
    .select("student_id, joined_at")
    .eq("class_id", classId);

  if (!data || data.length === 0) return [];

  const studentIds = data.map((d) => d.student_id);
  const { data: users } = await supabase
    .from("newsiq_users")
    .select("id, name, email")
    .in("id", studentIds)
    .order("name");

  const joinMap = Object.fromEntries(data.map((d) => [d.student_id, d.joined_at]));
  return (users || []).map((u) => ({
    ...u,
    joined_at: joinMap[u.id],
  }));
}

// ============ 퀴즈 ============

export async function saveQuiz(quiz: {
  id: string;
  title: string;
  description: string;
  grade: string;
  topic: string;
  questions: any[];
  teacherId?: string;
  classId?: string;
}) {
  const { error } = await supabase.from("newsiq_quizzes").upsert({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    grade: quiz.grade,
    topic: quiz.topic,
    questions: quiz.questions,
    teacher_id: quiz.teacherId || null,
    class_id: quiz.classId || null,
    is_published: true,
  });
  if (error) throw error;
}

export async function getQuizzes(limit = 20) {
  const { data } = await supabase
    .from("newsiq_quizzes")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data || [];
}

export async function getQuizzesByTeacher(teacherId: string) {
  const { data } = await supabase
    .from("newsiq_quizzes")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getQuizzesByClass(classId: string) {
  const { data } = await supabase
    .from("newsiq_quizzes")
    .select("*")
    .eq("class_id", classId)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getQuiz(id: string) {
  const { data } = await supabase
    .from("newsiq_quizzes")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

// ============ 퀴즈 결과 ============

export async function saveQuizResult(result: {
  quizId: string;
  studentId: string;
  answers: any[];
  score: number;
  total: number;
  areaScores?: AreaScores;
}) {
  const { error } = await supabase.from("newsiq_quiz_results").insert({
    quiz_id: result.quizId,
    student_id: result.studentId,
    answers: result.answers,
    score: result.score,
    total: result.total,
    area_scores: result.areaScores || null,
  });
  if (error) throw error;
}

export async function getQuizResults(quizId: string) {
  const { data } = await supabase
    .from("newsiq_quiz_results")
    .select("*, newsiq_users!newsiq_quiz_results_student_id_fkey(name)")
    .eq("quiz_id", quizId)
    .order("completed_at", { ascending: false });

  return (data || []).map((r: any) => ({
    ...r,
    student_name: r.newsiq_users?.name || "",
  }));
}

export async function getStudentResults(studentId: string) {
  const { data } = await supabase
    .from("newsiq_quiz_results")
    .select("*, newsiq_quizzes!newsiq_quiz_results_quiz_id_fkey(title, topic)")
    .eq("student_id", studentId)
    .order("completed_at", { ascending: false });

  return (data || []).map((r: any) => ({
    ...r,
    quiz_title: r.newsiq_quizzes?.title || "",
    topic: r.newsiq_quizzes?.topic || "",
  }));
}

export async function getClassResults(classId: string) {
  const { data: quizzes } = await supabase
    .from("newsiq_quizzes")
    .select("id, title")
    .eq("class_id", classId);

  if (!quizzes || quizzes.length === 0) return [];

  const quizIds = quizzes.map((q) => q.id);
  const { data } = await supabase
    .from("newsiq_quiz_results")
    .select("*, newsiq_users!newsiq_quiz_results_student_id_fkey(name)")
    .in("quiz_id", quizIds)
    .order("completed_at", { ascending: false });

  const quizMap = Object.fromEntries(quizzes.map((q) => [q.id, q.title]));
  return (data || []).map((r: any) => ({
    ...r,
    student_name: r.newsiq_users?.name || "",
    quiz_title: quizMap[r.quiz_id] || "",
  }));
}

// ============ 교사 대시보드 통계 ============

export async function getTeacherStats(teacherId: string) {
  const { count: classCount } = await supabase
    .from("newsiq_classes")
    .select("*", { count: "exact", head: true })
    .eq("teacher_id", teacherId);

  const { data: teacherClasses } = await supabase
    .from("newsiq_classes")
    .select("id")
    .eq("teacher_id", teacherId);

  let studentCount = 0;
  if (teacherClasses && teacherClasses.length > 0) {
    const classIds = teacherClasses.map((c) => c.id);
    const { count } = await supabase
      .from("newsiq_class_students")
      .select("student_id", { count: "exact", head: true })
      .in("class_id", classIds);
    studentCount = count || 0;
  }

  const { count: quizCount } = await supabase
    .from("newsiq_quizzes")
    .select("*", { count: "exact", head: true })
    .eq("teacher_id", teacherId);

  const { data: results } = await supabase
    .from("newsiq_quiz_results")
    .select("score, total, newsiq_quizzes!inner(teacher_id)")
    .eq("newsiq_quizzes.teacher_id", teacherId);

  let avgScore = 0;
  if (results && results.length > 0) {
    const total = results.reduce((sum, r) => sum + (r.score / r.total) * 100, 0);
    avgScore = Math.round(total / results.length);
  }

  return {
    classCount: classCount || 0,
    studentCount,
    quizCount: quizCount || 0,
    avgScore,
  };
}

// ============ 인증서 ============

export async function saveCertificate(cert: {
  id: string;
  studentId: string;
  quizResultId: string;
  certificateNumber: string;
  areaScores: AreaScores;
  overallScore: number;
  gradeLevel: string;
  qrVerificationUrl?: string;
}) {
  const { error } = await supabase.from("newsiq_certificates").insert({
    id: cert.id,
    student_id: cert.studentId,
    quiz_result_id: cert.quizResultId,
    certificate_number: cert.certificateNumber,
    area_scores: cert.areaScores,
    overall_score: cert.overallScore,
    grade_level: cert.gradeLevel,
    qr_verification_url: cert.qrVerificationUrl || null,
  });
  if (error) throw error;
}

export async function getCertificate(id: string): Promise<NewsIQCertificate | null> {
  const { data } = await supabase
    .from("newsiq_certificates")
    .select("*")
    .eq("id", id)
    .single();
  return data;
}

export async function getCertificateByNumber(certNumber: string): Promise<NewsIQCertificate | null> {
  const { data } = await supabase
    .from("newsiq_certificates")
    .select("*")
    .eq("certificate_number", certNumber)
    .single();
  return data;
}

// ============ 유틸 ============

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateJoinCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}
