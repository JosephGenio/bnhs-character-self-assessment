const submissions = require('../repositories/submissions.repo');
const AppError = require('../utils/AppError');

async function listSubmissions(req, res) {
  const setId = req.query.set_id || undefined;
  const rows = await submissions.listAll({ setId });
  res.json(rows);
}

async function getSubmission(req, res) {
  const submission = await submissions.findById(req.params.id);
  if (!submission) throw new AppError(404, 'Submission not found');

  const answers = await submissions.findAnswersBySubmissionId(submission.id);

  const questionsMap = new Map();
  for (const row of answers) {
    if (!questionsMap.has(row.question_id)) {
      questionsMap.set(row.question_id, {
        question_id: row.question_id,
        question_text: row.question_text,
        question_type: row.question_type,
        selected_choices: [],
      });
    }
    questionsMap.get(row.question_id).selected_choices.push({
      choice_id: row.choice_id,
      choice_text: row.choice_text,
    });
  }

  res.json({ ...submission, answers: Array.from(questionsMap.values()) });
}

module.exports = { listSubmissions, getSubmission };
