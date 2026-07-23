CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE admins (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE questionnaire_sets (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title              VARCHAR(255) NOT NULL,
  description        TEXT,
  is_published       BOOLEAN NOT NULL DEFAULT false,
  published_at       TIMESTAMPTZ,
  qr_code_target_url TEXT,
  qr_code_data       TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE questions (
  id             SERIAL PRIMARY KEY,
  set_id         UUID NOT NULL REFERENCES questionnaire_sets(id) ON DELETE CASCADE,
  question_text  TEXT NOT NULL,
  question_type  VARCHAR(10) NOT NULL CHECK (question_type IN ('radio','checkbox')),
  position       INTEGER NOT NULL DEFAULT 0,
  is_required    BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_questions_set_id ON questions(set_id);

CREATE TABLE choices (
  id           SERIAL PRIMARY KEY,
  question_id  INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  choice_text  TEXT NOT NULL,
  position     INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_choices_question_id ON choices(question_id);

CREATE TABLE student_responses (
  id              BIGSERIAL PRIMARY KEY,
  set_id          UUID NOT NULL REFERENCES questionnaire_sets(id),
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  contact_number  VARCHAR(30),
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_student_responses_set_id ON student_responses(set_id);

CREATE TABLE response_answers (
  id             BIGSERIAL PRIMARY KEY,
  submission_id  BIGINT NOT NULL REFERENCES student_responses(id) ON DELETE CASCADE,
  question_id    INTEGER NOT NULL REFERENCES questions(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (submission_id, question_id)
);
CREATE INDEX idx_response_answers_submission_id ON response_answers(submission_id);

CREATE TABLE response_answer_choices (
  id                  BIGSERIAL PRIMARY KEY,
  response_answer_id  BIGINT NOT NULL REFERENCES response_answers(id) ON DELETE CASCADE,
  choice_id           INTEGER NOT NULL REFERENCES choices(id),
  UNIQUE (response_answer_id, choice_id)
);
CREATE INDEX idx_response_answer_choices_answer_id ON response_answer_choices(response_answer_id);

-- Note: schema_migrations is bootstrapped by src/db/migrate.js before this file runs.
