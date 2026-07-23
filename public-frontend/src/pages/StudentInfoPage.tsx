import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSet } from '../api/public.api';
import { useSubmission } from '../context/SubmissionContext';
import { InvalidSetPage } from './InvalidSetPage';
import type { PublicSet } from '../types';

export function StudentInfoPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { setStudentInfo } = useSubmission();

  const [set, setSet] = useState<PublicSet | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contactNumber, setContactNumber] = useState('');

  useEffect(() => {
    if (!setId) return;
    getSet(setId)
      .then(setSet)
      .catch(() => setNotFound(true));
  }, [setId]);

  if (notFound) return <InvalidSetPage />;
  if (!set) return <p>Loading…</p>;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStudentInfo({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      contact_number: contactNumber.trim() || undefined,
    });
    navigate(`/s/${setId}/questions`);
  }

  return (
    <div className="card">
      <h2>{set.title}</h2>
      {set.description && <p>{set.description}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="firstName">First name</label>
          <input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="contactNumber">Contact number (optional)</label>
          <input id="contactNumber" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
        </div>
        <button className="btn" type="submit">
          Next
        </button>
      </form>
    </div>
  );
}
