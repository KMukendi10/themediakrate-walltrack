import test from 'node:test'
import assert from 'node:assert/strict'

import { getGoogleStreetViewImageUrl } from '../src/lib/google-street-view.ts'

test('does not request a Street View image without an API key', () => {
  assert.equal(getGoogleStreetViewImageUrl(-26.2, 28.0, undefined), null)
  assert.equal(getGoogleStreetViewImageUrl(-26.2, 28.0, '  '), null)
})

test('builds a bounded Street View Static API image URL for valid coordinates', () => {
  const imageUrl = getGoogleStreetViewImageUrl(-26.2, 28.0, 'restricted-key')
  assert.ok(imageUrl)

  const url = new URL(imageUrl)
  assert.equal(url.origin, 'https://maps.googleapis.com')
  assert.equal(url.pathname, '/maps/api/streetview')
  assert.equal(url.searchParams.get('size'), '480x240')
  assert.equal(url.searchParams.get('location'), '-26.2,28')
  assert.equal(url.searchParams.get('return_error_code'), 'true')
  assert.equal(url.searchParams.get('key'), 'restricted-key')
})

test('rejects invalid coordinates', () => {
  assert.equal(getGoogleStreetViewImageUrl(91, 28, 'restricted-key'), null)
  assert.equal(getGoogleStreetViewImageUrl(-26, -181, 'restricted-key'), null)
})
