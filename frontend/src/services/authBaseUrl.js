export function getAuthBaseUrl() {
  if (process.env.REACT_APP_AUTH_BASE_URL) {
    return process.env.REACT_APP_AUTH_BASE_URL;
  }

  if (typeof window === 'undefined') {
    return 'http://localhost:8080';
  }

  const hostname = window.location.hostname;
  if (!hostname) {
    return 'http://localhost:8080';
  }

  return `${window.location.protocol}//${hostname}:8080`;
}
