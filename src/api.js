// 백엔드 API 레이어 (JWT 저장/첨부/자동 갱신 포함)
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

// ---------- 토큰/유저 저장 ----------
export const getAccess = () => localStorage.getItem('access');
export const getRefresh = () => localStorage.getItem('refresh');
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

export const saveAuth = ({ access, refresh, user }) => {
  if (access) localStorage.setItem('access', access);
  if (refresh) localStorage.setItem('refresh', refresh);
  if (user) localStorage.setItem('user', JSON.stringify(user));
};

export const clearAuth = () => {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  localStorage.removeItem('user');
};

export const isLoggedIn = () => !!getAccess();

// ---------- 공통 fetch (401이면 refresh 후 1회 재시도) ----------
async function request(path, { method = 'GET', body, auth = true, _retried = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && getAccess()) headers['Authorization'] = `Bearer ${getAccess()}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && getRefresh() && !_retried) {
    const ok = await tryRefresh();
    if (ok) return request(path, { method, body, auth, _retried: true });
    clearAuth();
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* 본문 없음 */
  }

  if (!res.ok) {
    const message = (data && (data.detail || Object.values(data)[0])) || `요청 실패 (${res.status})`;
    const err = new Error(Array.isArray(message) ? message[0] : message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function tryRefresh() {
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: getRefresh() }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    saveAuth({ access: data.access });
    return true;
  } catch {
    return false;
  }
}

// ---------- 인증 ----------
export const login = (email, password) =>
  request('/api/auth/login/', { method: 'POST', body: { email, password }, auth: false });

export const register = (payload) =>
  request('/api/auth/register/', { method: 'POST', body: payload, auth: false });

export const fetchMe = () => request('/api/auth/me/');

export const deleteAccount = () => request('/api/auth/me/', { method: 'DELETE' });

// 비밀번호 재설정 (Firebase 이메일 링크 인증 후 받은 ID 토큰 사용)
export const resetPassword = (idToken, newPassword) =>
  request('/api/auth/password-reset/', {
    method: 'POST',
    body: { id_token: idToken, new_password: newPassword },
    auth: false,
  });

// ---------- 프린터 ----------
export const fetchPrinters = () => request('/api/printers/', { auth: false });
export const startPrinter = (id) => request(`/api/printers/${id}/use/`, { method: 'POST' });
export const finishPrinter = (id) => request(`/api/printers/${id}/finish/`, { method: 'POST' });

// ---------- 예약 ----------
export const createReservation = (printerId) =>
  request('/api/reservations/', { method: 'POST', body: { printer: printerId } });
export const fetchMyReservations = () => request('/api/reservations/mine/');

// ---------- 기록/알림 ----------
export const fetchMyLogs = () => request('/api/printer-logs/mine/');
export const fetchNotifications = () => request('/api/notifications/');
export const readNotification = (id) => request(`/api/notifications/${id}/read/`, { method: 'POST' });
export const readAllNotifications = () => request('/api/notifications/read-all/', { method: 'POST' });

// ---------- 화면 표시 헬퍼 ----------
// 백엔드 프린터 1건 -> 상태확인 화면 표시 상태
export function statusForMain(printer) {
  if (printer.status === 'UNAVAILABLE') return 'unavailable';
  if (printer.status === 'IN_USE') return 'in_use';
  // AVAILABLE + 우선권(10분) 예약 -> 노란 예약 표시
  if (printer.reservation && printer.reservation.phase === 'PRIORITY') return 'reserved';
  return 'available';
}

// 백엔드 프린터 1건 -> 예약하기 화면 표시 상태
export function statusForReserve(printer) {
  if (printer.status === 'UNAVAILABLE') return 'unavailable';
  if (printer.reservation) return 'reserved'; // WAITING이든 PRIORITY든 노랑
  if (printer.status === 'IN_USE') return 'in_use'; // 예약 가능
  return 'available'; // 비어있음 -> 예약 불가
}
