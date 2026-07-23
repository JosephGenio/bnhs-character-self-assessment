import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createChoice,
  createQuestion,
  createSet,
  deleteChoice,
  deleteQuestion,
  getSet,
  publishSet,
  updateChoice,
  updateQuestion,
  updateSet,
} from '../api/sets.api';
import type { QuestionnaireSetDetail, QuestionType } from '../types';
import { QuestionEditor } from '../components/QuestionEditor';
import { QRCodeDisplay } from '../components/QRCodeDisplay';

export function SetEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id;

  const [set, setSet] = useState<QuestionnaireSetDetail | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<QuestionType>('radio');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh(setId: string) {
    const data = await getSet(setId);
    setSet(data);
    setTitle(data.title);
    setDescription(data.description || '');
  }

  useEffect(() => {
    if (id) {
      refresh(id).catch(() => setError('Failed to load questionnaire set.'));
    }
  }, [id]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const created = await createSet({ title, description: description || undefined });
      navigate(`/sets/${created.id}`);
    } catch {
      setError('Failed to create questionnaire set.');
    } finally {
      setBusy(false);
    }
  }

  async function withReload(action: () => Promise<unknown>) {
    if (!id) return;
    setError(null);
    try {
      await action();
      await refresh(id);
    } catch {
      setError('Action failed. Please try again.');
    }
  }

  function saveMeta() {
    withReload(() => updateSet(id!, { title, description }));
  }

  function addQuestion() {
    if (!newQuestionText.trim()) return;
    withReload(() => createQuestion(id!, { question_text: newQuestionText.trim(), question_type: newQuestionType })).then(
      () => setNewQuestionText('')
    );
  }

  async function handlePublish() {
    if (!id) return;
    if (!window.confirm('Publishing locks this set permanently — questions and choices can no longer be edited. Continue?')) {
      return;
    }
    setBusy(true);
    try {
      await publishSet(id);
      await refresh(id);
    } catch {
      setError('Failed to publish. Make sure every question has at least one choice.');
    } finally {
      setBusy(false);
    }
  }

  if (isNew) {
    return (
      <div className="card" style={{ maxWidth: 500 }}>
        <h2>New Questionnaire Set</h2>
        <form onSubmit={handleCreate}>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="description">Description (optional)</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn" type="submit" disabled={busy}>
            Create draft
          </button>
        </form>
      </div>
    );
  }

  if (error && !set) return <p className="error-text">{error}</p>;
  if (!set) return <p>Loading…</p>;

  const locked = set.is_published;

  return (
    <div>
      <div className="card">
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={locked} onBlur={saveMeta} />
        </div>
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={locked}
            onBlur={saveMeta}
          />
        </div>
        {locked ? (
          <span className="badge badge-published">Published — locked</span>
        ) : (
          <span className="badge badge-draft">Draft</span>
        )}
      </div>

      {locked && set.qr_code_data && set.qr_code_target_url && (
        <QRCodeDisplay qrDataUrl={set.qr_code_data} targetUrl={set.qr_code_target_url} setTitle={set.title} />
      )}

      <h3>Questions</h3>
      {error && <p className="error-text">{error}</p>}

      {set.questions.map((q) => (
        <QuestionEditor
          key={q.id}
          question={q}
          onUpdateQuestion={(fields) => withReload(() => updateQuestion(id!, q.id, fields))}
          onDeleteQuestion={() => withReload(() => deleteQuestion(id!, q.id))}
          onAddChoice={(text) => withReload(() => createChoice(id!, q.id, { choice_text: text }))}
          onUpdateChoice={(cid, text) => withReload(() => updateChoice(id!, q.id, cid, { choice_text: text }))}
          onDeleteChoice={(cid) => withReload(() => deleteChoice(id!, q.id, cid))}
        />
      ))}

      {!locked && (
        <div className="card">
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              style={{ flex: 1 }}
              placeholder="New question text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
            />
            <select value={newQuestionType} onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}>
              <option value="radio">Single choice (radio)</option>
              <option value="checkbox">Multiple choice (checkbox)</option>
            </select>
            <button className="btn btn-secondary" type="button" onClick={addQuestion}>
              Add question
            </button>
          </div>
        </div>
      )}

      {!locked && (
        <button className="btn" type="button" onClick={handlePublish} disabled={busy}>
          Publish &amp; Generate QR
        </button>
      )}
    </div>
  );
}
