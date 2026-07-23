const sets = require('../repositories/sets.repo');
const questions = require('../repositories/questions.repo');
const choices = require('../repositories/choices.repo');
const submissions = require('../repositories/submissions.repo');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const { submissionSchema } = require('../utils/validate');

async function getPublishedSet(req, res) {
  const set = await sets.findById(req.params.id);
  if (!set || !set.is_published) {
    throw new AppError(404, 'Questionnaire not found or not available');
  }

  const setQuestions = await questions.listBySetId(set.id);
  const questionIds = setQuestions.map((q) => q.id);
  const allChoices = await choices.listByQuestionIds(questionIds);

  const choicesByQuestion = new Map();
  for (const choice of allChoices) {
    if (!choicesByQuestion.has(choice.question_id)) choicesByQuestion.set(choice.question_id, []);
    choicesByQuestion.get(choice.question_id).push({ id: choice.id, choice_text: choice.choice_text });
  }

  res.json({
    id: set.id,
    title: set.title,
    description: set.description,
    questions: setQuestions.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type,
      is_required: q.is_required,
      choices: choicesByQuestion.get(q.id) || [],
    })),
  });
}

async function submitAnswers(req, res) {
  const set = await sets.findById(req.params.id);
  if (!set || !set.is_published) {
    throw new AppError(404, 'Questionnaire not found or not available');
  }

  const body = submissionSchema.parse(req.body);

  const setQuestions = await questions.listBySetId(set.id);
  const questionsById = new Map(setQuestions.map((q) => [q.id, q]));

  const requiredQuestionIds = setQuestions.filter((q) => q.is_required).map((q) => q.id);
  const answeredQuestionIds = new Set(body.answers.map((a) => a.question_id));
  const missing = requiredQuestionIds.filter((id) => !answeredQuestionIds.has(id));
  if (missing.length > 0) {
    throw new AppError(400, 'Missing answers for required questions', { missing });
  }

  const allChoices = await choices.listByQuestionIds(setQuestions.map((q) => q.id));
  const choicesById = new Map(allChoices.map((c) => [c.id, c]));

  for (const answer of body.answers) {
    const question = questionsById.get(answer.question_id);
    if (!question) {
      throw new AppError(400, `Question ${answer.question_id} does not belong to this set`);
    }

    if (question.question_type === 'radio' && answer.choice_ids.length !== 1) {
      throw new AppError(400, `Question "${question.question_text}" requires exactly one choice`);
    }

    for (const choiceId of answer.choice_ids) {
      const choice = choicesById.get(choiceId);
      if (!choice || choice.question_id !== question.id) {
        throw new AppError(400, `Choice ${choiceId} does not belong to question ${question.id}`);
      }
    }
  }

  const result = await db.withTransaction(async (client) => {
    const submission = await submissions.createSubmission(client, {
      setId: set.id,
      firstName: body.first_name,
      lastName: body.last_name,
      contactNumber: body.contact_number,
    });

    for (const answer of body.answers) {
      const responseAnswer = await submissions.createAnswer(client, {
        submissionId: submission.id,
        questionId: answer.question_id,
      });
      for (const choiceId of answer.choice_ids) {
        await submissions.createAnswerChoice(client, {
          responseAnswerId: responseAnswer.id,
          choiceId,
        });
      }
    }

    return submission;
  });

  res.status(201).json({ id: result.id, submitted_at: result.submitted_at });
}

module.exports = { getPublishedSet, submitAnswers };
