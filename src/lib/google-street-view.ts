export function getGoogleStreetViewImageUrl(
  latitude: number,
  longitude: number,
  apiKey: string | undefined
) {
  if (
    !apiKey?.trim() ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null
  }

  const url = new URL('https://maps.googleapis.com/maps/api/streetview')
  url.searchParams.set('size', '480x240')
  url.searchParams.set('location', `${latitude},${longitude}`)
  url.searchParams.set('fov', '90')
  url.searchParams.set('pitch', '0')
  url.searchParams.set('return_error_code', 'true')
  url.searchParams.set('key', apiKey.trim())
  return url.toString()
}
