export function normalizeInputUrl(rawValue: string) {
  const trimmedValue = rawValue.trim();

  if (!trimmedValue) {
    throw new Error('Enter a URL');
  }

  const normalizedValue = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmedValue)
    ? trimmedValue
    : `https://${trimmedValue}`;

  let url: URL;

  try {
    url = new URL(normalizedValue);
  } catch {
    throw new Error('Enter a valid URL');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only http and https URLs are allowed');
  }

  return url.toString();
}

export function formatDate(value: string | null) {
  if (!value) {
    return 'Never';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

export function formatShortDate(value: string | null) {
  if (!value) {
    return 'Not set';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium'
  }).format(new Date(value));
}
