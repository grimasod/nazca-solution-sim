import { describe, expect, it } from 'vitest'
import {
  mapLocationRows,
  mapRadialCenterRows,
  parseSheetValues,
} from '@/composables/useFetchGoogleSheets'

describe('Google Sheets parsers', () => {
  it('converts 2D sheet arrays into header-keyed row objects', () => {
    const rows = parseSheetValues([
      ['Name', 'Latitude', 'Longitude'],
      ['Machu Picchu', '-13.163', '-72.545'],
    ])
    expect(rows).toEqual([{ Name: 'Machu Picchu', Latitude: '-13.163', Longitude: '-72.545' }])
  })

  it('maps location rows with LatLon instances and parsed tags', () => {
    const locations = mapLocationRows(
      [
        {
          Name: 'Giza',
          Latitude: '29.979',
          Longitude: '31.134',
          Tags: 'pyramid,egypt',
          'Is Used In Sim': 'TRUE',
          Link: 'https://example.com',
        },
      ],
      'site',
    )

    expect(locations).toHaveLength(1)
    expect(locations[0]!.name).toBe('Giza')
    expect(locations[0]!.tags).toEqual(['pyramid', 'egypt'])
    expect(locations[0]!.isUsedInSim).toBe(true)
    expect(locations[0]!.latlon.lat).toBeCloseTo(29.979, 3)
  })

  it('groups radial center rows with child great circles and ignores leading orphan rows', () => {
    const rcs = mapRadialCenterRows([
      { Name: '', 'GC Name': 'Orphan', 'GC Angle': '15' },
      { Name: 'rA', Latitude: '-14.7', Longitude: '-75.1' },
      { Name: '', 'GC Name': 'GC1', 'GC Angle': '45.5' },
      { Name: '', 'GC Name': 'GC2', 'GC Angle': '120' },
    ])

    expect(rcs).toHaveLength(1)
    expect(rcs[0]!.name).toBe('rA')
    expect(rcs[0]!.greatCircles).toEqual([
      { name: 'GC1', angle: 45.5 },
      { name: 'GC2', angle: 120 },
    ])
  })
})
