import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), "data", "newsliterai.db");
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initTables(db);
  }
  return db;
}

function initTables(db: Database.Database) {
  db.exec(`
    -- 사용자 (교사 + 학생 통합)
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('teacher', 'student')),
      school TEXT,
      grade TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- 학급 (교사가 생성)
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      teacher_id TEXT NOT NULL,
      join_code TEXT UNIQUE NOT NULL,
      grade TEXT NOT NULL,
      school TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (teacher_id) REFERENCES users(id)
    );

    -- 학급-학생 매핑
    CREATE TABLE IF NOT EXISTS class_students (
      class_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      joined_at TEXT DEFAULT (datetime('now')),
      PRIMARY KEY (class_id, student_id),
      FOREIGN KEY (class_id) REFERENCES classes(id),
      FOREIGN KEY (student_id) REFERENCES users(id)
    );

    -- 퀴즈
    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      grade TEXT NOT NULL,
      topic TEXT NOT NULL,
      questions TEXT NOT NULL,
      teacher_id TEXT,
      class_id TEXT,
      is_published INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (teacher_id) REFERENCES users(id),
      FOREIGN KEY (class_id) REFERENCES classes(id)
    );

    -- 퀴즈 결과
    CREATE TABLE IF NOT EXISTS quiz_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      answers TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      completed_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (quiz_id) REFERENCES quizzes(id),
      FOREIGN KEY (student_id) REFERENCES users(id)
    );

    -- 저장된 뉴스 기사
    CREATE TABLE IF NOT EXISTS saved_articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      source TEXT,
      category TEXT,
      url TEXT,
      keywords TEXT,
      saved_by TEXT,
      saved_at TEXT DEFAULT (datetime('now')),
      memo TEXT,
      FOREIGN KEY (saved_by) REFERENCES users(id)
    );
  `);
}

// ============ 사용자 ============

export function createUser(user: {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: "teacher" | "student";
  school?: string;
  grade?: string;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, name, role, school, grade)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(user.id, user.email, user.passwordHash, user.name, user.role, user.school || null, user.grade || null);
}

export function getUserByEmail(email: string) {
  const db = getDb();
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
}

export function getUserById(id: string) {
  const db = getDb();
  return db.prepare("SELECT id, email, name, role, school, grade, created_at FROM users WHERE id = ?").get(id) as any;
}

// ============ 학급 ============

export function createClass(cls: {
  id: string;
  name: string;
  teacherId: string;
  joinCode: string;
  grade: string;
  school?: string;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO classes (id, name, teacher_id, join_code, grade, school)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(cls.id, cls.name, cls.teacherId, cls.joinCode, cls.grade, cls.school || null);
}

export function getClassesByTeacher(teacherId: string) {
  const db = getDb();
  const classes = db.prepare(
    `SELECT c.*,
       (SELECT COUNT(*) FROM class_students cs WHERE cs.class_id = c.id) as student_count
     FROM classes c WHERE c.teacher_id = ? ORDER BY c.created_at DESC`
  ).all(teacherId) as any[];
  return classes;
}

export function getClassByJoinCode(joinCode: string) {
  const db = getDb();
  return db.prepare("SELECT * FROM classes WHERE join_code = ?").get(joinCode) as any;
}

export function getClassById(id: string) {
  const db = getDb();
  return db.prepare("SELECT * FROM classes WHERE id = ?").get(id) as any;
}

export function joinClass(classId: string, studentId: string) {
  const db = getDb();
  db.prepare(
    `INSERT OR IGNORE INTO class_students (class_id, student_id) VALUES (?, ?)`
  ).run(classId, studentId);
}

export function getStudentClasses(studentId: string) {
  const db = getDb();
  return db.prepare(
    `SELECT c.*, u.name as teacher_name
     FROM classes c
     JOIN class_students cs ON c.id = cs.class_id
     JOIN users u ON c.teacher_id = u.id
     WHERE cs.student_id = ?
     ORDER BY cs.joined_at DESC`
  ).all(studentId) as any[];
}

export function getClassStudents(classId: string) {
  const db = getDb();
  return db.prepare(
    `SELECT u.id, u.name, u.email, cs.joined_at
     FROM users u
     JOIN class_students cs ON u.id = cs.student_id
     WHERE cs.class_id = ?
     ORDER BY u.name`
  ).all(classId) as any[];
}

// ============ 퀴즈 ============

export function saveQuiz(quiz: {
  id: string;
  title: string;
  description: string;
  grade: string;
  topic: string;
  questions: any[];
  teacherId?: string;
  classId?: string;
}) {
  const db = getDb();
  db.prepare(
    `INSERT OR REPLACE INTO quizzes (id, title, description, grade, topic, questions, teacher_id, class_id, is_published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(quiz.id, quiz.title, quiz.description, quiz.grade, quiz.topic, JSON.stringify(quiz.questions), quiz.teacherId || null, quiz.classId || null);
}

export function getQuizzes(limit = 20) {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM quizzes WHERE is_published = 1 ORDER BY created_at DESC LIMIT ?"
  ).all(limit) as any[];
  return rows.map((r) => ({ ...r, questions: JSON.parse(r.questions) }));
}

export function getQuizzesByTeacher(teacherId: string) {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM quizzes WHERE teacher_id = ? ORDER BY created_at DESC"
  ).all(teacherId) as any[];
  return rows.map((r) => ({ ...r, questions: JSON.parse(r.questions) }));
}

export function getQuizzesByClass(classId: string) {
  const db = getDb();
  const rows = db.prepare(
    "SELECT * FROM quizzes WHERE class_id = ? AND is_published = 1 ORDER BY created_at DESC"
  ).all(classId) as any[];
  return rows.map((r) => ({ ...r, questions: JSON.parse(r.questions) }));
}

export function getQuiz(id: string) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM quizzes WHERE id = ?").get(id) as any;
  if (!row) return null;
  return { ...row, questions: JSON.parse(row.questions) };
}

// ============ 퀴즈 결과 ============

export function saveQuizResult(result: {
  quizId: string;
  studentId: string;
  answers: any[];
  score: number;
  total: number;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO quiz_results (quiz_id, student_id, answers, score, total)
     VALUES (?, ?, ?, ?, ?)`
  ).run(result.quizId, result.studentId, JSON.stringify(result.answers), result.score, result.total);
}

export function getQuizResults(quizId: string) {
  const db = getDb();
  return db.prepare(
    `SELECT qr.*, u.name as student_name
     FROM quiz_results qr
     JOIN users u ON qr.student_id = u.id
     WHERE qr.quiz_id = ?
     ORDER BY qr.completed_at DESC`
  ).all(quizId) as any[];
}

export function getStudentResults(studentId: string) {
  const db = getDb();
  return db.prepare(
    `SELECT qr.*, q.title as quiz_title, q.topic
     FROM quiz_results qr
     JOIN quizzes q ON qr.quiz_id = q.id
     WHERE qr.student_id = ?
     ORDER BY qr.completed_at DESC`
  ).all(studentId) as any[];
}

export function getClassResults(classId: string) {
  const db = getDb();
  return db.prepare(
    `SELECT qr.*, u.name as student_name, q.title as quiz_title
     FROM quiz_results qr
     JOIN users u ON qr.student_id = u.id
     JOIN quizzes q ON qr.quiz_id = q.id
     WHERE q.class_id = ?
     ORDER BY qr.completed_at DESC`
  ).all(classId) as any[];
}

// 교사 대시보드 통계
export function getTeacherStats(teacherId: string) {
  const db = getDb();

  const classCount = (db.prepare(
    "SELECT COUNT(*) as cnt FROM classes WHERE teacher_id = ?"
  ).get(teacherId) as any).cnt;

  const studentCount = (db.prepare(
    `SELECT COUNT(DISTINCT cs.student_id) as cnt
     FROM class_students cs
     JOIN classes c ON cs.class_id = c.id
     WHERE c.teacher_id = ?`
  ).get(teacherId) as any).cnt;

  const quizCount = (db.prepare(
    "SELECT COUNT(*) as cnt FROM quizzes WHERE teacher_id = ?"
  ).get(teacherId) as any).cnt;

  const avgScore = (db.prepare(
    `SELECT AVG(CAST(qr.score AS FLOAT) / qr.total * 100) as avg
     FROM quiz_results qr
     JOIN quizzes q ON qr.quiz_id = q.id
     WHERE q.teacher_id = ?`
  ).get(teacherId) as any).avg;

  return {
    classCount,
    studentCount,
    quizCount,
    avgScore: avgScore ? Math.round(avgScore) : 0,
  };
}
