export function getBaseUrl(requestUrl?: string) {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  }

  if (requestUrl) {
    return new URL(requestUrl).origin;
  }

  return 'http://localhost:3000';
}
