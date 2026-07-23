import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listSets } from '../api/sets.api';
import type { QuestionnaireSet } from '../types';

export function DashboardPage() {
  const [sets, setSets] = useState<QuestionnaireSet[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSets()
      .then(setSets)
      .catch(() => setError('Failed to load questionnaire sets.'));
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Questionnaire Sets</h2>
        <Link className="btn" to="/sets/new">
          + New Set
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {!sets && !error && <p>Loading…</p>}

      {sets && sets.length === 0 && <p>No questionnaire sets yet. Create your first one.</p>}

      {sets && sets.length > 0 && (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Submissions</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sets.map((set) => (
                <tr key={set.id}>
                  <td>{set.title}</td>
                  <td>
                    <span className={`badge ${set.is_published ? 'badge-published' : 'badge-draft'}`}>
                      {set.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td>{set.submission_count ?? 0}</td>
                  <td>
                    <Link to={`/sets/${set.id}`}>{set.is_published ? 'View' : 'Edit'}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
