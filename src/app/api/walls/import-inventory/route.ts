import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'

import { authorizeRoles } from '@/lib/supabase/authorization'
import {
  getTmkInventoryWallRecord,
  TMK_INVENTORY,
} from '@/lib/tmk-inventory'

export async function POST() {
  const auth = await authorizeRoles(['admin'])
  if (!auth.authorized) return auth.response

  const records = TMK_INVENTORY.map((wall) =>
    getTmkInventoryWallRecord(wall, auth.user.id)
  )

  const { data: existingWalls, error: lookupError } = await auth.supabase
    .from('walls')
    .select('description')
    .like(
      'description',
      'Imported from The Media Krate Hyper-Local Proximity Site Inventory - December 2026 (source index %'
    )

  if (lookupError) {
    console.error('TMK inventory duplicate lookup error:', lookupError)
    return NextResponse.json(
      { error: 'Unable to check whether this inventory was already imported.' },
      { status: 500 }
    )
  }

  const existingDescriptions = new Set(
    (existingWalls ?? []).map((wall) => wall.description)
  )
  const newRecords = records.filter(
    (record) => !existingDescriptions.has(record.description)
  )

  if (newRecords.length > 0) {
    const { error: insertError } = await auth.supabase
      .from('walls')
      .insert(newRecords)

    if (insertError) {
      console.error('TMK inventory import error:', insertError)
      return NextResponse.json(
        { error: 'Unable to import the wall inventory. No locations were added.' },
        { status: 500 }
      )
    }

    revalidatePath('/dashboard/walls')
    revalidatePath('/dashboard/map')
    revalidatePath('/dashboard')
  }

  return NextResponse.json({
    imported: newRecords.length,
    skipped: records.length - newRecords.length,
    total: records.length,
  })
}
