import { request } from './client.js';

// Change these endpoint paths if your existing NestJS controllers use other routes.
const workspacePath = (id) => '/workspaces/' + encodeURIComponent(id);
const idPath = (id) => encodeURIComponent(id);

export async function getSession(signal) {
  return request('/auth/session', { signal });
}
export async function signIn(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}
export async function signUp(details) {
  return request('/auth/signup', { method: 'POST', body: details });
}
export async function updateProfile(session, details) {
  return request('/auth/profile', { method: 'PATCH', body: details, csrfToken: session.csrfToken });
}
export async function signOut(session) {
  return request('/auth/logout', { method: 'POST', csrfToken: session.csrfToken });
}
export async function getDashboard(workspaceId, period = 'week', signal) {
  return request(workspacePath(workspaceId) + '/dashboard?' + new URLSearchParams({ period }), { signal });
}
export async function decideApproval(session, approval, decision, key) {
  return request(workspacePath(session.workspace.id) + '/approvals/' + idPath(approval.id) + '/decision', {
    method: 'POST', body: { decision, version: approval.version }, csrfToken: session.csrfToken, idempotencyKey: key,
  });
}
export async function setWorkflowActive(session, workflowId, active, key) {
  return request(workspacePath(session.workspace.id) + '/workflows/' + idPath(workflowId), {
    method: 'PATCH', body: { active }, csrfToken: session.csrfToken, idempotencyKey: key,
  });
}
export async function requestTask(session, description, key) {
  return request(workspacePath(session.workspace.id) + '/tasks', {
    method: 'POST', body: { description }, csrfToken: session.csrfToken, idempotencyKey: key,
  });
}

