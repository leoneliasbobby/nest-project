const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkErr) {
    throw new Error(
      'Unable to reach the server. Please verify the backend is running.'
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const err = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.details = data?.details || null;
    throw err;
  }

  return data;
}

export function checkHealth() {
  return request('/health');
}

export function fetchHabits({
  date,
  includeArchived = false,
  archivedOnly = false,
  category,
} = {}) {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (includeArchived) params.set('includeArchived', 'true');
  if (archivedOnly) params.set('archivedOnly', 'true');
  if (category && category !== 'All') params.set('category', category);
  const query = params.toString();
  return request(`/habits${query ? `?${query}` : ''}`);
}

export function fetchHabitById(id, date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return request(`/habits/${id}${query}`);
}

export function createHabit(payload) {
  return request('/habits', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateHabit(id, payload, date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return request(`/habits/${id}${query}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteHabit(id) {
  return request(`/habits/${id}`, {
    method: 'DELETE',
  });
}

export function fetchCompletions({ date, startDate, endDate, habitId } = {}) {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (startDate) params.set('startDate', startDate);
  if (endDate) params.set('endDate', endDate);
  if (habitId) params.set('habitId', habitId);
  const query = params.toString();
  return request(`/completions${query ? `?${query}` : ''}`);
}

export function markHabitComplete(habitId, date) {
  return request('/completions', {
    method: 'POST',
    body: JSON.stringify({ habitId, date }),
  });
}

export function undoHabitCompletion(completionId) {
  return request(`/completions/${completionId}`, {
    method: 'DELETE',
  });
}

export function fetchProgressSummary({ date, month } = {}) {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (month) params.set('month', month);
  const query = params.toString();
  return request(`/progress/summary${query ? `?${query}` : ''}`);
}

export function exportProgressBackup() {
  return request('/progress/export');
}
