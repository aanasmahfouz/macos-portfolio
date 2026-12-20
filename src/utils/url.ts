export const checkURL = (str: string): boolean => {
  const trimmed = str.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      parsed.hostname === "localhost" ||
      /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(parsed.hostname) ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(parsed.hostname)
    );
  } catch {
    return false;
  }
};
