export const getGoogleMapsEmbedUrl = (
  query: string,
  apiKey: string = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? ""
): string | null => {
  const trimmedQuery = query.trim();
  const trimmedKey = apiKey.trim();
  if (!trimmedQuery || !trimmedKey) return null;

  return `https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(trimmedQuery)}&key=${encodeURIComponent(trimmedKey)}`;
};

export const getGoogleMapsSearchUrl = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query.trim())}`;
