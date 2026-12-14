'use client'

import { useRef, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Props = {
  wallId: string
}

export default function WallPhotoUploader({ wallId }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const photo = event.target.files?.[0]
    if (!photo) return

    setError('')
    setMessage('')

    const extensionByType: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }
    const extension = extensionByType[photo.type]
    if (!extension) {
      setError('Use a JPEG, PNG, or WebP image.')
      event.target.value = ''
      return
    }
    if (photo.size === 0 || photo.size > 10 * 1024 * 1024) {
      setError('The photo must be smaller than 10 MB.')
      event.target.value = ''
      return
    }

    setUploading(true)

    const supabase = createClient()
    let imagePath: string | null = null
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()
      if (authError || !user) {
        throw new Error('Your session has expired. Sign in again to upload a photo.')
      }

      const filePath = `${wallId}/wall/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage
        .from('wall-photos')
        .upload(filePath, photo, {
          cacheControl: '3600',
          upsert: false,
          contentType: photo.type,
        })
      if (uploadError) {
        console.error('Wall photo storage upload error:', uploadError)
        throw new Error('Unable to upload the photo. Check storage permissions and try again.')
      }
      imagePath = filePath

      const { error: photoError } = await supabase
        .from('wall_photos')
        .insert({
          wall_id: wallId,
          image_path: imagePath,
          photo_type: 'wall',
          caption: 'Current wall photo',
          uploaded_by: user.id,
        })

      if (photoError) {
        console.error('Wall photo metadata insert error:', photoError)
        const { error: cleanupError } = await supabase.storage
          .from('wall-photos')
          .remove([imagePath])
        imagePath = null
        if (cleanupError) {
          console.error('Wall photo upload rollback error:', cleanupError)
          throw new Error('The photo record could not be saved and the uploaded file could not be removed. Contact an administrator.')
        }
        throw new Error('Unable to save the photo record. The uploaded file was removed.')
      }

      setMessage('Photo added to this wall.')
      router.refresh()
    } catch (uploadError) {
      if (imagePath) {
        const { error: cleanupError } = await supabase.storage
          .from('wall-photos')
          .remove([imagePath])
        if (cleanupError) {
          console.error('Wall photo upload rollback error:', cleanupError)
        }
      }
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Unable to upload this photo. Please try again.'
      )
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleUpload}
        disabled={uploading}
        className="sr-only"
        aria-label="Choose a wall photo"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-[#E7FF3C] hover:text-[#E7FF3C] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {uploading ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <Camera size={17} />
        )}
        {uploading ? 'Uploading photo…' : 'Add current photo'}
      </button>
      <p className="text-xs text-gray-500">JPEG, PNG, or WebP · Max 10 MB</p>
      {message && <p role="status" className="text-xs text-green-400">{message}</p>}
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
