const db = require('../config/db');

function listAll({ setId } = {}) {
  const params = [];
  let where = '';
  if (setId) {
    params.push(setId);
    where = 'WHERE sr.set_id = $1';
  }

  return db
    .query(
      `SELECT sr.id, sr.first_name, sr.last_name, sr.contact_number, sr.submitted_at,
              sr.set_id, s.title AS set_title
       FROM student_responses sr
       JOIN questionnaire_sets s ON s.id = sr.set_id
       ${where}
       ORDER BY sr.submitted_at DESC`,
      params
    )
    .then((r) => r.rows);
}

function findById(id) {
  return db
    .query(
      `SELECT sr.*, s.title AS set_title
       FROM student_responses sr
       JOIN questionnaire_sets s ON s.id = sr.set_id
       WHERE sr.id = $1`,
      [id]
    )
    .then((r) => r.rows[0]);
}

function findAnswersBySubmissionId(submissionId) {
  return db
    .query(
      `SELECT ra.question_id, q.question_text, q.question_type,
              c.id AS choice_id, c.choice_text
       FROM response_answers ra
       JOIN questions q ON q.id = ra.question_id
       JOIN response_answer_choices rac ON rac.response_answer_id = ra.id
       JOIN choices c ON c.id = rac.choice_id
       WHERE ra.submission_id = $1
       ORDER BY q.position ASC, q.id ASC, c.position ASC, c.id ASC`,
      [submissionId]
    )
    .then((r) => r.rows);
}

function createSubmission(client, { setId, firstName, lastName, contactNumber }) {
  return client
    .query(
      `INSERT INTO student_responses (set_id, first_name, last_name, contact_number)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [setId, firstName, lastName, contactNumber || null]
    )
    .then((r) => r.rows[0]);
}

function createAnswer(client, { submissionId, questionId }) {
  return client
    .query(
      `INSERT INTO response_answers (submission_id, question_id)
       VALUES ($1, $2)
       RETURNING *`,
      [submissionId, questionId]
    )
    .then((r) => r.rows[0]);
}

function createAnswerChoice(client, { responseAnswerId, choiceId }) {
  return client.query(
    `INSERT INTO response_answer_choices (response_answer_id, choice_id)
     VALUES ($1, $2)`,
    [responseAnswerId, choiceId]
  );
}

module.exports = {
  listAll,
  findById,
  findAnswersBySubmissionId,
  createSubmission,
  createAnswer,
  createAnswerChoice,
};
