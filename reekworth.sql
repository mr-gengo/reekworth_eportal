PRAGMA foreign_keys = ON;

-- TABLE 1: SUBJECTS
CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE
);

-- TABLE 2: EXAMS
CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    duration_minutes INTEGER DEFAULT 25,
    total_marks INTEGER DEFAULT 0,
    teacher_name TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
);

-- TABLE 3: QUESTIONS
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (
        type IN ('mcq', 'short', 'structured')
    ),
    question_text TEXT NOT NULL,
    options_json TEXT,
    correct_answer TEXT,
    marks INTEGER DEFAULT 1,
    parent_id INTEGER,
    feedback TEXT,
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (parent_id) REFERENCES questions(id)
);

-- TABLE 4: ATTEMPTS
CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id INTEGER NOT NULL,
    learner_name TEXT NOT NULL,
    learner_email TEXT NOT NULL COLLATE NOCASE,
    learner_class TEXT,
    answers_json TEXT DEFAULT '{}',
    auto_score INTEGER DEFAULT 0,
    teacher_score INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    teacher_comments_json TEXT DEFAULT '{}',
    session_token TEXT UNIQUE,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    submitted_at DATETIME,
    status TEXT DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'submitted', 'marked', 'released')),
    UNIQUE (exam_id, learner_email),
    FOREIGN KEY (exam_id) REFERENCES exams(id)
);