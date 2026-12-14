
'use client'

import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, Map as MapIcon, Satellite } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import { getGoogleStreetViewImageUrl } from '@/lib/google-street-view'

type Wall = {
  id: string
  wall_code: string
  name: string
  latitude: number
  longitude: number
  address: string | null
  suburb: string | null
  city: string | null
  status: string
  currentPhotoUrl?: string
  currentPhotoCaption?: string | null
  currentPhotoCreatedAt?: string
}

export type WallMapProps = {
  walls: Wall[]
  selectedWallId?: string
  streetViewApiKey?: string
}

const wallIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 42px;
      height: 42px;
      background: #E7FF3C;
      border: 3px solid #111111;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 3px 12px rgba(0,0,0,0.4);
    ">
      <div style="
        width: 11px;
        height: 11px;
        background: #111111;
        border-radius: 50%;
      "></div>
    </div>
  `,
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -42],
})

type Basemap = 'street' | 'satellite'

function createBasemap(style: Basemap) {
  if (style === 'satellite') {
    return L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution:
          'Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community',
        maxZoom: 19,
        className: 'walltrack-satellite-tiles',
      }
    )
  }

  return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    className: 'walltrack-street-tiles',
  })
}

export default function WallMap({
  walls,
  selectedWallId,
  streetViewApiKey,
}: WallMapProps) {
  const mapShellRef = useRef<HTMLDivElement>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)
  const basemapRef = useRef<Basemap>('street')
  const [basemap, setBasemap] = useState<Basemap>('street')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === mapShellRef.current)
      setFullscreenError('')
      requestAnimationFrame(() => mapRef.current?.invalidateSize({ pan: false }))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return

    const center: [number, number] =
      walls.length > 0
        ? [walls[0].latitude, walls[0].longitude]
        : [-26.2041, 28.0473]
    const map = L.map(container, {
      scrollWheelZoom: true,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 120,
      wheelDebounceTime: 40,
      zoomAnimation: true,
      fadeAnimation: true,
      markerZoomAnimation: true,
    }).setView(center, walls.length > 0 ? 12 : 10)
    mapRef.current = map

    tileLayerRef.current = createBasemap(basemapRef.current).addTo(map)

    const markerGroup = L.markerClusterGroup({
      maxClusterRadius: 60,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount()
        cluster.options.title = `${count} walls in this area. Activate to zoom in.`
        cluster.options.alt = `${count} clustered wall locations`
        return L.divIcon({
          className: 'walltrack-marker-cluster',
          html: `<span aria-hidden="true">${count}</span>`,
          iconSize: L.point(48, 48),
        })
      },
    })
    const markerById = new Map<string, L.Marker>()

    for (const wall of walls) {
      const popup = L.DomUtil.create('div', 'min-w-[220px] max-w-[280px] text-black')
      const code = L.DomUtil.create('p', 'text-xs font-semibold text-gray-500', popup)
      code.textContent = wall.wall_code

      const name = L.DomUtil.create('h3', 'mt-1 text-sm font-bold', popup)
      name.textContent = wall.name

      const address = L.DomUtil.create('p', 'mt-1 text-xs text-gray-600', popup)
      address.textContent =
        [wall.address, wall.suburb, wall.city].filter(Boolean).join(', ') ||
        'No address recorded'

      const status = L.DomUtil.create('p', 'mt-2 text-xs font-semibold', popup)
      status.textContent = `Status: ${wall.status.replaceAll('_', ' ')}`

      if (wall.currentPhotoUrl) {
        const currentPhotoSection = L.DomUtil.create('div', 'mt-3', popup)
        const currentPhotoLabel = L.DomUtil.create(
          'p',
          'mb-1 text-xs font-semibold text-gray-700',
          currentPhotoSection
        )
        currentPhotoLabel.textContent = 'Latest team photo'

        const currentPhoto = L.DomUtil.create(
          'img',
          'block h-[120px] w-full rounded object-cover',
          currentPhotoSection
        )
        currentPhoto.src = wall.currentPhotoUrl
        currentPhoto.alt = wall.currentPhotoCaption || `Latest photo of ${wall.name}`

        if (wall.currentPhotoCreatedAt) {
          const photoDate = L.DomUtil.create(
            'time',
            'mt-1 block text-[11px] text-gray-500',
            currentPhotoSection
          )
          photoDate.dateTime = wall.currentPhotoCreatedAt
          photoDate.textContent = `Added ${new Date(wall.currentPhotoCreatedAt).toLocaleDateString()}`
        }
      }

      const googlePreview = L.DomUtil.create('div', 'mt-3', popup)
      const googleImage = L.DomUtil.create(
        'img',
        'hidden h-[120px] w-full rounded object-cover',
        googlePreview
      )
      googleImage.alt = `Google Street View near ${wall.name}`
      googleImage.width = 480
      googleImage.height = 240

      const googleStatus = L.DomUtil.create(
        'p',
        'text-xs text-gray-500',
        googlePreview
      )
      googleStatus.textContent = streetViewApiKey
        ? 'Loading Google Street View…'
        : 'Street View image preview is not configured.'

      const streetViewImageUrl = getGoogleStreetViewImageUrl(
        wall.latitude,
        wall.longitude,
        streetViewApiKey
      )
      googleImage.addEventListener('load', () => {
        googleImage.classList.remove('hidden')
        googleStatus.textContent = ''
      })
      googleImage.addEventListener('error', () => {
        googleImage.classList.add('hidden')
        googleStatus.textContent = 'Street View image unavailable for this location.'
      })

      const streetView = L.DomUtil.create(
        'a',
        'mt-3 inline-block text-xs font-semibold text-blue-700 underline',
        popup
      )
      streetView.href = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${wall.latitude},${wall.longitude}`
      streetView.target = '_blank'
      streetView.rel = 'noopener noreferrer'
      streetView.textContent = 'Open Street View'

      const marker = L.marker([wall.latitude, wall.longitude], { icon: wallIcon })
        .setZIndexOffset(1000)
        .bindPopup(popup)
      marker.on('popupopen', () => {
        if (streetViewImageUrl && !googleImage.hasAttribute('src')) {
          googleImage.src = streetViewImageUrl
        }
      })
      marker.options.title = `${wall.wall_code}: ${wall.name}. Activate to view wall details.`
      marker.options.alt = `Map pin for ${wall.wall_code}: ${wall.name}`
      markerById.set(wall.id, marker)
      markerGroup.addLayer(marker)
    }
    map.addLayer(markerGroup)

    const selectedWall = walls.find((wall) => wall.id === selectedWallId)
    const selectedMarker = selectedWall && markerById.get(selectedWall.id)
    if (selectedMarker) {
      markerGroup.zoomToShowLayer(selectedMarker, () => selectedMarker.openPopup())
    } else if (walls.length > 0) {
      const bounds = L.latLngBounds(
        walls.map((wall) => [wall.latitude, wall.longitude])
      )
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14, animate: true })
    }

    return () => {
      mapRef.current = null
      tileLayerRef.current = null
      map.remove()
    }
  }, [walls, selectedWallId, streetViewApiKey])

  function changeBasemap(nextBasemap: Basemap) {
    if (basemapRef.current === nextBasemap) return

    basemapRef.current = nextBasemap
    setBasemap(nextBasemap)

    const map = mapRef.current
    if (!map) return

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current)
    }

    tileLayerRef.current = createBasemap(nextBasemap).addTo(map)
  }

  async function toggleFullscreen() {
    const mapShell = mapShellRef.current
    if (!mapShell) return

    setFullscreenError('')
    try {
      if (document.fullscreenElement === mapShell) {
        await document.exitFullscreen()
      } else if (mapShell.requestFullscreen) {
        await mapShell.requestFullscreen()
      } else {
        setFullscreenError('Fullscreen is not supported by this browser.')
      }
    } catch (error) {
      console.error('Map fullscreen error:', error)
      setFullscreenError('Unable to open the map in fullscreen.')
    }
  }

  return (
    <div
      ref={mapShellRef}
      className="walltrack-map-shell relative h-full min-h-[400px] overflow-hidden rounded-xl border border-white/10"
    >
      <button
        type="button"
        onClick={toggleFullscreen}
        aria-label={isFullscreen ? 'Exit fullscreen map' : 'View map fullscreen'}
        aria-pressed={isFullscreen}
        className="absolute right-3 top-3 z-[1000] inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#171717]/95 px-3 py-2 text-sm font-medium text-white shadow-lg transition hover:border-[#E7FF3C]/60 hover:text-[#E7FF3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7FF3C]"
      >
        {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        <span>{isFullscreen ? 'Exit fullscreen' : 'Full screen'}</span>
      </button>
      <div
        role="group"
        aria-label="Map imagery"
        className="absolute bottom-5 left-3 z-[1000] flex rounded-lg border border-white/15 bg-[#171717]/95 p-1 shadow-lg"
      >
        <button
          type="button"
          onClick={() => changeBasemap('street')}
          aria-pressed={basemap === 'street'}
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-white transition hover:text-[#E7FF3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7FF3C] aria-pressed:bg-[#E7FF3C] aria-pressed:text-black"
        >
          <MapIcon size={17} aria-hidden="true" />
          <span>Street</span>
        </button>
        <button
          type="button"
          onClick={() => changeBasemap('satellite')}
          aria-pressed={basemap === 'satellite'}
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-white transition hover:text-[#E7FF3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7FF3C] aria-pressed:bg-[#E7FF3C] aria-pressed:text-black"
        >
          <Satellite size={17} aria-hidden="true" />
          <span>Satellite</span>
        </button>
      </div>
      {fullscreenError && (
        <p
          role="alert"
          className="absolute right-3 top-14 z-[1000] rounded-lg border border-red-500/30 bg-[#171717]/95 px-3 py-2 text-xs text-red-300 shadow-lg"
        >
          {fullscreenError}
        </p>
      )}
      <div
        ref={mapContainerRef}
        className="walltrack-dark-map h-full min-h-[400px] w-full"
      />
    </div>
  )
}
