import client from './client';
import type { SubmissionDetail, SubmissionListItem } from '../types';

export function listSubmissions(setId?: string) {
  return client
    .get<SubmissionListItem[]>('/admin/submissions', { params: setId ? { set_id: setId } : undefined })
    .then((r) => r.data);
}

export function getSubmission(id: number) {
  return client.get<SubmissionDetail>(`/admin/submissions/${id}`).then((r) => r.data);
}
