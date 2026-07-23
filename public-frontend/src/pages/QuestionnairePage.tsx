import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { getSet, submitAnswers } from '../api/public.api';
import { useSubmission } from '../context/SubmissionContext';
import { RadioQuestion } from '../components/RadioQuestion';
import { CheckboxQuestion } from '../components/CheckboxQuestion';
import { InvalidSetPage } from './InvalidSetPage';
import type { PublicSet } from '../types';

export function QuestionnairePage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { studentInfo, answers, setAnswer, toAnswerInputs, reset } = useSubmission();

  const [set, setSet] = useState<PublicSet | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!setId) return;
    getSet(setId)
      .then(setSet)
      .catch(() => setNotFound(true));
  }, [setId]);

  if (!studentInfo) return <Navigate to={`/s/${setId}`} replace />;
  if (notFound) return <InvalidSetPage />;
  if (!set) return <p>Loading…</p>;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const missing = set!.questions.filter((q) => q.is_required && !(answers[q.id]?.length > 0));
    if (missing.length > 0) {
      setError('Please answer all required questions before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      await submitAnswers(setId!, studentInfo!, toAnswerInputs());
      reset();
      navigate(`/s/${setId}/thank-you`);
    } catch {
      setError('Failed to submit your answers. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h2>{set.title}</h2>
      <form onSubmit={handleSubmit}>
        {set.questions.map((q) =>
          q.question_type === 'radio' ? (
            <RadioQuestion key={q.id} question={q} selected={answers[q.id] || []} onChange={(ids) => setAnswer(q.id, ids)} />
          ) : (
            <CheckboxQuestion key={q.id} question={q} selected={answers[q.id] || []} onChange={(ids) => setAnswer(q.id, ids)} />
          )
        )}
        {error && <p className="error-text">{error}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
