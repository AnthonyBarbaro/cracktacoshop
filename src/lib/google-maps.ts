type MapsLocation = {
  address: string;
  placeId?: string;
  googleMapsUrl?: string;
};

type MapsDirectionsOptions = MapsLocation & {
  origin?: string;
};

type MapsEmbedOptions = MapsLocation & {
  apiKey?: string;
  latitude?: number;
  longitude?: number;
};

export function getGoogleMapsSearchUrl({
  address,
  placeId,
  googleMapsUrl,
}: MapsLocation): string {
  const normalizedGoogleMapsUrl = googleMapsUrl?.trim();
  if (normalizedGoogleMapsUrl) {
    return normalizedGoogleMapsUrl;
  }

  const normalizedPlaceId = placeId?.trim();
  const query = encodeURIComponent(address);

  if (normalizedPlaceId) {
    return `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(normalizedPlaceId)}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function getGoogleMapsDirectionsUrl({
  address,
  placeId,
  origin,
}: MapsDirectionsOptions): string {
  const normalizedPlaceId = placeId?.trim();
  const destination = encodeURIComponent(address);
  const normalizedOrigin = origin?.trim();
  const originParam = normalizedOrigin ? `&origin=${encodeURIComponent(normalizedOrigin)}` : "";

  if (normalizedPlaceId) {
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}${originParam}&destination_place_id=${encodeURIComponent(normalizedPlaceId)}`;
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${destination}${originParam}`;
}

export function getGoogleMapsEmbedUrl({
  address,
  placeId,
  apiKey,
  latitude,
  longitude,
}: MapsEmbedOptions): string {
  const normalizedPlaceId = placeId?.trim();
  const normalizedApiKey = apiKey?.trim();
  const coordinates = Number.isFinite(latitude) && Number.isFinite(longitude)
    ? `${latitude},${longitude}`
    : undefined;

  if (normalizedApiKey) {
    const query = normalizedPlaceId ? `place_id:${normalizedPlaceId}` : address;
    const center = coordinates ? `&center=${encodeURIComponent(coordinates)}` : "";
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(normalizedApiKey)}&q=${encodeURIComponent(query)}${center}&zoom=15`;
  }

  // The keyless embed needs coordinates or an address rather than a place_id query.
  const query = coordinates ?? address;
  const center = coordinates ? `&ll=${encodeURIComponent(coordinates)}` : "";
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}${center}&z=15&output=embed`;
}
