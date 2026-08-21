import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSubmission } from '../api/submissions.api';
import type { SubmissionDetail } from '../types';

export function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getSubmission(Number(id))
      .then(setSubmission)
      .catch(() => setError('Failed to load submission.'));
  }, [id]);

  if (error) return <p className="error-text">{error}</p>;
  if (!submission) return <p>Loading…</p>;

  return (
    <div>
      <Link className="back-link" to="/submissions">
        &larr; Back to submissions
      </Link>
      <h2>
        {submission.first_name} {submission.last_name}
      </h2>
      <p>
        Contact: {submission.contact_number || '—'} · Set: {submission.set_title} · Submitted:{' '}
        {new Date(submission.submitted_at).toLocaleString()}
      </p>

      {submission.answers.map((answer) => (
        <div className="card" key={answer.question_id}>
          <strong>{answer.question_text}</strong>
          <ul>
            {answer.selected_choices.map((c) => (
              <li key={c.choice_id}>{c.choice_text}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
