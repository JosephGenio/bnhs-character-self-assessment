const readline = require('readline');
const { pool, query } = require('../src/config/db');

function confirm(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

async function main() {
  const answer = await confirm(
    'This will permanently delete ALL questionnaire sets, questions, choices, and student submissions.\n' +
      'Admin accounts will be kept. Continue? [y/N] '
  );

  if (answer !== 'y' && answer !== 'yes') {
    console.log('Aborted. No data was deleted.');
    return;
  }

  // CASCADE also clears questions/choices (via questionnaire_sets) and
  // response_answers/response_answer_choices (via student_responses).
  await query('TRUNCATE questionnaire_sets, student_responses RESTART IDENTITY CASCADE');
  console.log('Cleared all questionnaire sets, questions, choices, and submissions. Admin accounts were kept.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
