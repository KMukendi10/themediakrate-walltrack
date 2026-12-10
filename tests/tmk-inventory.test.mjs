import test from 'node:test'
import assert from 'node:assert/strict'

import {
  getTmkInventoryWallRecord,
  TMK_INVENTORY,
} from '../src/lib/tmk-inventory.ts'

test('TMK inventory includes all 92 spreadsheet locations with valid coordinates', () => {
  assert.equal(TMK_INVENTORY.length, 92)

  for (const wall of TMK_INVENTORY) {
    assert.ok(wall.address.trim())
    assert.ok(wall.area.trim())
    assert.ok(wall.latitude >= -90 && wall.latitude <= 90)
    assert.ok(wall.longitude >= -180 && wall.longitude <= 180)
  }
})

test('inventory identity is stable and preserves co-located spreadsheet rows', () => {
  const sourceRows = TMK_INVENTORY.map((wall) => wall.sourceRow)
  assert.equal(new Set(sourceRows).size, TMK_INVENTORY.length)

  const coLocatedWalls = TMK_INVENTORY.filter(
    (wall) => wall.latitude === -29.741291 && wall.longitude === 30.993153
  )
  assert.equal(coLocatedWalls.length, 2)

  const firstRecord = getTmkInventoryWallRecord(coLocatedWalls[0], 'admin-id')
  const secondRecord = getTmkInventoryWallRecord(coLocatedWalls[1], 'admin-id')
  assert.notEqual(firstRecord.description, secondRecord.description)
  assert.equal(firstRecord.status, 'active')
  assert.equal(firstRecord.registered_by, 'admin-id')
})
