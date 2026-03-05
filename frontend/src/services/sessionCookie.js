const SESSION_ACTIVITY_COOKIE = 'mla_session_activity';
const SESSION_MAX_AGE_SECONDS = 60 * 60;
const SESSION_IDLE_TIMEOUT_MS = 60 * 60 * 1000;

function isAllowedWebProtocol() {
  return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function isSecureContext() {
  return window.location.protocol === 'https:';
}

function setCookie(name, value, maxAgeSeconds) {
  if (!isAllowedWebProtocol()) {
    return;
  }

  const securePart = isSecureContext() ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Strict${securePart}`;
}

function getCookie(name) {
  if (!isAllowedWebProtocol()) {
    return null;
  }

  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const cookie of cookies) {
    const [cookieName, ...parts] = cookie.split('=');
    if (cookieName === name) {
      return decodeURIComponent(parts.join('='));
    }
  }
  return null;
}

export function setSessionActivityNow() {
  setCookie(SESSION_ACTIVITY_COOKIE, String(Date.now()), SESSION_MAX_AGE_SECONDS);
}

export function clearSessionActivityCookie() {
  if (!isAllowedWebProtocol()) {
    return;
  }

  const securePart = isSecureContext() ? '; Secure' : '';
  document.cookie = `${SESSION_ACTIVITY_COOKIE}=; Max-Age=0; Path=/; SameSite=Strict${securePart}`;
}

export function hasSessionIdleTimedOut() {
  const timestamp = getCookie(SESSION_ACTIVITY_COOKIE);
  if (!timestamp) {
    return true;
  }

  const lastActivity = Number(timestamp);
  if (Number.isNaN(lastActivity)) {
    return true;
  }

  return Date.now() - lastActivity > SESSION_IDLE_TIMEOUT_MS;
}

export function getSessionIdleTimeoutMs() {
  return SESSION_IDLE_TIMEOUT_MS;
}
