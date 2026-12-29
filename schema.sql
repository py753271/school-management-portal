PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS school(id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, year TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), role TEXT NOT NULL CHECK(role IN ('principal','teacher','student')), login TEXT NOT NULL, name TEXT NOT NULL, password_hash TEXT, activation_hash TEXT, activation_expires INTEGER, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(school_id,login));
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_session_exp ON sessions(expires);
CREATE TABLE IF NOT EXISTS login_limits(key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS classes(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), grade INTEGER NOT NULL CHECK(grade BETWEEN 1 AND 12), section TEXT NOT NULL, class_teacher_id INTEGER REFERENCES users(id), active INTEGER NOT NULL DEFAULT 1, UNIQUE(school_id,grade,section));
CREATE TABLE IF NOT EXISTS subjects(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), name TEXT NOT NULL, UNIQUE(school_id,name));
CREATE TABLE IF NOT EXISTS class_subjects(class_id INTEGER NOT NULL REFERENCES classes(id), subject_id INTEGER NOT NULL REFERENCES subjects(id), PRIMARY KEY(class_id,subject_id));
CREATE TABLE IF NOT EXISTS teacher_scope(teacher_id INTEGER NOT NULL REFERENCES users(id), class_id INTEGER NOT NULL REFERENCES classes(id), subject_id INTEGER NOT NULL REFERENCES subjects(id), PRIMARY KEY(teacher_id,class_id,subject_id));
CREATE INDEX IF NOT EXISTS idx_scope_class ON teacher_scope(class_id,subject_id);
CREATE TABLE IF NOT EXISTS students(user_id INTEGER PRIMARY KEY REFERENCES users(id), school_id INTEGER NOT NULL REFERENCES school(id), class_id INTEGER NOT NULL REFERENCES classes(id), roll TEXT NOT NULL, guardian TEXT NOT NULL DEFAULT '', UNIQUE(class_id,roll));
CREATE TABLE IF NOT EXISTS registers(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), class_id INTEGER NOT NULL REFERENCES classes(id), day TEXT NOT NULL, creator_id INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(class_id,day));
CREATE INDEX IF NOT EXISTS idx_regs_school_day ON registers(school_id,day);
CREATE TABLE IF NOT EXISTS attendance(register_id INTEGER NOT NULL REFERENCES registers(id), student_id INTEGER NOT NULL REFERENCES students(user_id), status TEXT NOT NULL DEFAULT 'unmarked' CHECK(status IN ('unmarked','present','absent','late')), version INTEGER NOT NULL DEFAULT 0, updated_by INTEGER REFERENCES users(id), updated_at TEXT, PRIMARY KEY(register_id,student_id));
CREATE INDEX IF NOT EXISTS idx_att_student ON attendance(student_id,register_id);
CREATE TABLE IF NOT EXISTS staff_attendance(teacher_id INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('present','absent','late','leave')), updated_by INTEGER NOT NULL REFERENCES users(id), PRIMARY KEY(teacher_id,day));
CREATE TABLE IF NOT EXISTS assignments(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), class_id INTEGER NOT NULL REFERENCES classes(id), subject_id INTEGER NOT NULL REFERENCES subjects(id), author_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL, instructions TEXT NOT NULL, due TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')), questions TEXT NOT NULL DEFAULT '[]', attachment_name TEXT, attachment_type TEXT, attachment_data TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_assign_class ON assignments(class_id,status,due);
CREATE TABLE IF NOT EXISTS submissions(assignment_id INTEGER NOT NULL REFERENCES assignments(id), student_id INTEGER NOT NULL REFERENCES students(user_id), answer TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','checked')), feedback TEXT NOT NULL DEFAULT '', attachment_name TEXT, attachment_type TEXT, attachment_data TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(assignment_id,student_id));
CREATE TABLE IF NOT EXISTS exams(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), class_id INTEGER NOT NULL REFERENCES classes(id), subject_id INTEGER NOT NULL REFERENCES subjects(id), author_id INTEGER NOT NULL REFERENCES users(id), name TEXT NOT NULL, max_marks REAL NOT NULL CHECK(max_marks>0), day TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), version INTEGER NOT NULL DEFAULT 0, UNIQUE(class_id,subject_id,name,day));
CREATE INDEX IF NOT EXISTS idx_exam_class ON exams(class_id,status,day);
CREATE TABLE IF NOT EXISTS marks(exam_id INTEGER NOT NULL REFERENCES exams(id), student_id INTEGER NOT NULL REFERENCES students(user_id), value REAL, status TEXT NOT NULL DEFAULT 'unmarked' CHECK(status IN ('unmarked','entered','absent')), PRIMARY KEY(exam_id,student_id));
CREATE INDEX IF NOT EXISTS idx_marks_student ON marks(student_id,exam_id);
CREATE TABLE IF NOT EXISTS timetable(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), class_id INTEGER NOT NULL REFERENCES classes(id), subject_id INTEGER NOT NULL REFERENCES subjects(id), teacher_id INTEGER NOT NULL REFERENCES users(id), weekday INTEGER NOT NULL CHECK(weekday BETWEEN 1 AND 7), starts TEXT NOT NULL, ends TEXT NOT NULL, room TEXT NOT NULL DEFAULT '', UNIQUE(class_id,weekday,starts));
CREATE TABLE IF NOT EXISTS notices(id INTEGER PRIMARY KEY, school_id INTEGER NOT NULL REFERENCES school(id), author_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published','archived')), version INTEGER NOT NULL DEFAULT 1, published_at TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_notice_school ON notices(school_id,status,published_at);
CREATE TABLE IF NOT EXISTS notice_read(notice_id INTEGER NOT NULL REFERENCES notices(id), user_id INTEGER NOT NULL REFERENCES users(id), version INTEGER NOT NULL, read_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(notice_id,user_id));
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,school_id INTEGER NOT NULL REFERENCES school(id), actor_id INTEGER REFERENCES users(id), action TEXT NOT NULL, entity TEXT NOT NULL, entity_id INTEGER, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS ai_usage(school_id INTEGER NOT NULL REFERENCES school(id), day TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(school_id,day));

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_login_folded ON users(school_id,upper(login));

CREATE TABLE IF NOT EXISTS create_requests(user_id INTEGER NOT NULL REFERENCES users(id), action TEXT NOT NULL, request_key TEXT NOT NULL, fingerprint TEXT NOT NULL, record_id INTEGER NOT NULL, expires INTEGER NOT NULL, PRIMARY KEY(user_id,action,request_key));

CREATE INDEX IF NOT EXISTS idx_users_school_role_active ON users(school_id,role,active,name);
CREATE INDEX IF NOT EXISTS idx_students_class_school ON students(class_id,school_id,user_id);
CREATE INDEX IF NOT EXISTS idx_assign_class_subject ON assignments(class_id,status,subject_id,id);
CREATE INDEX IF NOT EXISTS idx_exam_class_subject ON exams(class_id,status,subject_id,id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id,assignment_id);
CREATE INDEX IF NOT EXISTS idx_audit_school_id ON audit(school_id,id);

