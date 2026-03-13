export function getAuthBaseUrl() {
  if (process.env.REACT_APP_AUTH_BASE_URL) {
    return process.env.REACT_APP_AUTH_BASE_URL;
  }

  if (typeof window === 'undefined') {
    return 'http://localhost:8080';
  }

  const { hostname, port, protocol } = window.location;
  if (!hostname) {
    return 'http://localhost:8080';
  }

  if (port === '3000') {
    return `${protocol}//${hostname}:8080`;
  }

  return '';
}
