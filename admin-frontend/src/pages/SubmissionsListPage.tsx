import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listSubmissions } from '../api/submissions.api';
import type { SubmissionListItem } from '../types';

export function SubmissionsListPage() {
  const [submissions, setSubmissions] = useState<SubmissionListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSubmissions()
      .then(setSubmissions)
      .catch(() => setError('Failed to load submissions.'));
  }, []);

  return (
    <div>
      <h2>Student Submissions</h2>
      {error && <p className="error-text">{error}</p>}
      {!submissions && !error && <p>Loading…</p>}
      {submissions && submissions.length === 0 && <p>No submissions yet.</p>}

      {submissions && submissions.length > 0 && (
        <div className="card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>Set</th>
                <th>Submitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td data-label="Student">
                    {s.first_name} {s.last_name}
                  </td>
                  <td data-label="Contact">{s.contact_number || '—'}</td>
                  <td data-label="Set">{s.set_title}</td>
                  <td data-label="Submitted">{new Date(s.submitted_at).toLocaleString()}</td>
                  <td>
                    <Link className="btn-action" to={`/submissions/${s.id}`}>
                      View
                    </Link>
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
