import { Suspense } from 'react'
import { connection } from 'next/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  MapPin,
  Ruler,
  CalendarDays,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Pencil,
  ExternalLink,
} from 'lucide-react'

import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'
import Topbar from '@/components/dashboard/Topbar'
import DeleteWallButton from '@/components/dashboard/DeleteWallButton'
import WallPhotoUploader from '@/components/dashboard/WallPhotoUploader'
import { getUserDatePreferences } from '@/lib/user-date-preferences'
import { formatAppDate } from '@/lib/date-format'

type WallDetailsProps = {
  params: Promise<{
    id: string
  }>
}

type Wall = {
  id: string
  wall_code: string
  name: string
  description: string | null
  wall_type: string | null
  address: string | null
  suburb: string | null
  city: string | null
  province: string | null
  postal_code: string | null
  latitude: number
  longitude: number
  location_method: string
  gps_accuracy: number | null
  width_m: number | null
  height_m: number | null
  status: string
  registered_by: string | null
  created_at: string
  updated_at: string
}

const statusStyles: Record<string, string> = {
  active: 'bg-green-500/10 text-green-400',
  inactive: 'bg-gray-500/10 text-gray-400',
  under_maintenance: 'bg-orange-500/10 text-orange-400',
  removed: 'bg-red-500/10 text-red-400',
}

function LoadingDetails() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111111] text-white">
      <p className="text-sm text-gray-400">
        Loading wall details...
      </p>
    </div>
  )
}

async function WallDetailsContent({
  params,
}: WallDetailsProps) {
  await connection()

  const { id } = await params

  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }
  const datePreferences = await getUserDatePreferences(supabase, user.id)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError) {
    console.error('Wall action authorization lookup error:', profileError)
  }
  const isAdmin = profile?.role === 'admin'

  const { data: wallData, error: wallError } = await supabase
    .from('walls')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (wallError) {
    console.error('Wall details database error:', wallError)

    return (
      <div className="flex min-h-screen bg-[#111111] text-white">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <Topbar email={user.email ?? 'Employee'} />

          <main className="p-8">
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">
              <div className="flex items-center gap-3">
                <AlertTriangle
                  size={22}
                  className="text-red-400"
                />

                <h2 className="text-lg font-bold">
                  Unable to Load Wall Details
                </h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-red-300">
                Something went wrong while retrieving this wall from the database.
              </p>

              <p className="mt-2 text-xs text-red-400">
                Error code: {wallError.code ?? 'Unknown'}
              </p>

              <p className="mt-1 text-xs text-red-400">
                {wallError.message}
              </p>

              <Link
                href="/dashboard/walls"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#E7FF3C] hover:underline"
              >
                <ArrowLeft size={16} />
                Back to Wall Management
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (!wallData) {
    notFound()
  }

  const wall = wallData as Wall

  const { data: photoRecords, error: photosError } = await supabase
    .from('wall_photos')
    .select('id, image_path, caption, created_at')
    .eq('wall_id', wall.id)
    .eq('photo_type', 'wall')
    .order('created_at', { ascending: false })
    .limit(20)

  if (photosError) {
    console.error('Wall photos lookup error:', photosError)
  }

  const photos = await Promise.all(
    (photoRecords ?? []).map(async (photo) => {
      const { data, error: signedUrlError } = await supabase.storage
        .from('wall-photos')
        .createSignedUrl(photo.image_path, 60 * 60)

      if (signedUrlError) {
        console.error('Wall photo URL error:', signedUrlError)
      }

      return {
        ...photo,
        signedUrl: data?.signedUrl ?? null,
      }
    })
  )

  const location = [
    wall.address,
    wall.suburb,
    wall.city,
    wall.province,
    wall.postal_code,
  ]
    .filter(Boolean)
    .join(', ')

  const formattedDate = (date: string | null) => {
    if (!date) return 'Not specified'
    return formatAppDate(date, datePreferences)
  }

  return (
    <div className="flex min-h-screen bg-[#111111] text-white">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar email={user.email ?? 'Employee'} />

        <main className="p-6 lg:p-8">
          <Link
            href="/dashboard/walls"
            className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#E7FF3C]"
          >
            <ArrowLeft size={16} />
            Back to Wall Management
          </Link>

          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-[#E7FF3C]/10 px-3 py-1.5 text-xs font-semibold text-[#E7FF3C]">
                  {wall.wall_code}
                </span>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                    statusStyles[wall.status] ??
                    'bg-gray-500/10 text-gray-400'
                  }`}
                >
                  {wall.status.replaceAll('_', ' ')}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-bold">
                {wall.name}
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Wall details and location information
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/dashboard/walls/${wall.id}/edit`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E7FF3C] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[#d4ec32]"
              >
                <Pencil size={17} />
                Edit Wall
              </Link>

              {isAdmin && <DeleteWallButton wallId={wall.id} />}

              <Link
                href={`/dashboard/map?wall=${wall.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-[#E7FF3C] hover:text-[#E7FF3C]"
              >
                <MapPin size={17} />
                View on Map
              </Link>
              <a
                href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${wall.latitude},${wall.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-[#E7FF3C] hover:text-[#E7FF3C]"
              >
                <ExternalLink size={17} />
                Street View
              </a>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <section className="rounded-xl border border-white/10 bg-[#1B1B1B] p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold">Wall photos</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Team-captured photos, newest first. Photos show the wall as of their capture date.
                    </p>
                  </div>
                  <WallPhotoUploader wallId={wall.id} />
                </div>

                {photosError ? (
                  <p role="alert" className="text-sm text-red-400">
                    Unable to load wall photos. Check photo storage and database permissions.
                  </p>
                ) : photos.length === 0 ? (
                  <p className="rounded-lg border border-white/10 bg-[#111111] p-5 text-sm text-gray-400">
                    No team photos have been added to this wall yet.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {photos.map((photo) => (
                      <article
                        key={photo.id}
                        className="overflow-hidden rounded-lg border border-white/10 bg-[#111111]"
                      >
                        {photo.signedUrl ? (
                          <a
                            href={photo.signedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                          >
                            <Image
                              src={photo.signedUrl}
                              alt={photo.caption || `Photo of ${wall.name}`}
                              width={1200}
                              height={900}
                              unoptimized
                              className="h-52 w-full object-cover"
                            />
                          </a>
                        ) : (
                          <div className="flex h-52 items-center justify-center text-sm text-gray-500">
                            Photo unavailable
                          </div>
                        )}
                        <div className="p-3">
                          <p className="text-sm text-gray-200">
                            {photo.caption || 'Wall photo'}
                          </p>
                          <time
                            dateTime={photo.created_at}
                            className="mt-1 block text-xs text-gray-500"
                          >
                            Uploaded {formattedDate(photo.created_at)}
                          </time>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-white/10 bg-[#1B1B1B] p-6">
                <h2 className="mb-6 text-lg font-bold">
                  General Information
                </h2>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Wall Name</p>
                    <p className="mt-2 text-sm font-medium">{wall.name}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Wall Code</p>
                    <p className="mt-2 text-sm font-medium">{wall.wall_code}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Wall Type</p>
                    <p className="mt-2 text-sm font-medium">
                      {wall.wall_type || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Current Status</p>
                    <p className="mt-2 text-sm font-medium capitalize">
                      {wall.status.replaceAll('_', ' ')}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/10 pt-6">
                  <p className="text-xs text-gray-500">Description</p>
                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {wall.description || 'No description provided.'}
                  </p>
                </div>
              </section>

              <section className="rounded-xl border border-white/10 bg-[#1B1B1B] p-6">
                <div className="mb-6 flex items-center gap-3">
                  <MapPin size={20} className="text-[#E7FF3C]" />
                  <h2 className="text-lg font-bold">
                    Location Information
                  </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">Full Address</p>
                    <p className="mt-2 text-sm text-gray-300">
                      {location || 'No address recorded'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Latitude</p>
                    <p className="mt-2 text-sm font-medium">{wall.latitude}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Longitude</p>
                    <p className="mt-2 text-sm font-medium">{wall.longitude}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Location Method</p>
                    <p className="mt-2 text-sm capitalize">
                      {wall.location_method}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">GPS Accuracy</p>
                    <p className="mt-2 text-sm">
                      {wall.gps_accuracy !== null
                        ? `${wall.gps_accuracy} metres`
                        : 'Not recorded'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-white/10 bg-[#1B1B1B] p-6">
                <div className="mb-6 flex items-center gap-3">
                  <Ruler size={20} className="text-[#E7FF3C]" />
                  <h2 className="text-lg font-bold">
                    Physical Specifications
                  </h2>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Width</p>
                    <p className="mt-2 text-2xl font-bold">
                      {wall.width_m !== null ? `${wall.width_m} m` : '—'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Height</p>
                    <p className="mt-2 text-2xl font-bold">
                      {wall.height_m !== null ? `${wall.height_m} m` : '—'}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">
                      Total Surface Area
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[#E7FF3C]">
                      {wall.width_m !== null && wall.height_m !== null
                        ? `${(wall.width_m * wall.height_m).toFixed(2)} m²`
                        : 'Not available'}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-xl border border-white/10 bg-[#1B1B1B] p-6">
                <h2 className="mb-5 text-lg font-bold">
                  Registration Details
                </h2>

                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <CalendarDays
                      size={18}
                      className="mt-0.5 text-[#E7FF3C]"
                    />
                    <div>
                      <p className="text-xs text-gray-500">Date Registered</p>
                      <p className="mt-1 text-sm">
                        {formattedDate(wall.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock
                      size={18}
                      className="mt-0.5 text-[#E7FF3C]"
                    />
                    <div>
                      <p className="text-xs text-gray-500">Last Updated</p>
                      <p className="mt-1 text-sm">
                        {formattedDate(wall.updated_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    {wall.status === 'active' ? (
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 text-green-400"
                      />
                    ) : (
                      <AlertTriangle
                        size={18}
                        className="mt-0.5 text-orange-400"
                      />
                    )}
                    <div>
                      <p className="text-xs text-gray-500">Wall Availability</p>
                      <p className="mt-1 text-sm capitalize">
                        {wall.status.replaceAll('_', ' ')}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function WallDetailsPage({
  params,
}: WallDetailsProps) {
  return (
    <Suspense fallback={<LoadingDetails />}>
      <WallDetailsContent params={params} />
    </Suspense>
  )
}
