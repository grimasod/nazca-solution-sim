import LatLon from 'geodesy/latlon-nvector-spherical.js'
import type { LocationItem, LocationType, RadialCenter } from '@/types/simulation'

export type SheetRow = Record<string, string>

interface GoogleSheetsResponse {
  values?: string[][]
}

export function parseSheetValues(values?: string[][]): SheetRow[] {
  if (!values || values.length <= 1) {
    return []
  }

  const headers = values[0] ?? []
  const rows = values.slice(1)

  return rows.map((row) => {
    const item: SheetRow = {}
    headers.forEach((header, index) => {
      item[header] = row[index] ?? ''
    })
    return item
  })
}

export function mapLocationRows(rows: SheetRow[], type: LocationType): LocationItem[] {
  return rows.map((location) => {
    const isUsedInSim = location['Is Used In Sim'] === 'TRUE'
    const latitude = Number(location.Latitude)
    const longitude = Number(location.Longitude)
    return {
      name: location.Name ?? '',
      type,
      tags: (location.Tags ?? '').split(',').filter(Boolean),
      isUsedInSim,
      isUsedInSimCustom: isUsedInSim,
      isUsedInSimCustomAll: isUsedInSim,
      location: {
        latitude,
        longitude,
      },
      latlon: new LatLon(latitude, longitude),
      link: location.Link ?? '',
    }
  })
}

export function mapRadialCenterRows(rows: SheetRow[]): RadialCenter[] {
  const result: RadialCenter[] = []

  for (const row of rows) {
    if (row.Name) {
      const latitude = Number(row.Latitude)
      const longitude = Number(row.Longitude)
      result.push({
        name: row.Name,
        location: { latitude, longitude },
        latlon: new LatLon(latitude, longitude),
        greatCircles: [],
      })
    } else if (result.length > 0) {
      const last = result[result.length - 1]!
      last.greatCircles.push({
        name: row['GC Name'] ?? '',
        angle: Number(row['GC Angle']),
      })
    }
  }

  return result
}

export function useFetchGoogleSheets() {
  const fetchData = async ({
    spreadsheetId,
    sheetName,
  }: {
    spreadsheetId: string
    sheetName: string
  }): Promise<SheetRow[]> => {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}?key=${import.meta.env.VITE_SHEETS_API_KEY}`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Failed to fetch data (${response.status}): ${response.statusText}`)
      }

      const result = (await response.json()) as GoogleSheetsResponse
      return parseSheetValues(result.values)
    } catch (err) {
      console.error('Error fetching Google Sheets data:', err)
    }
    return []
  }

  const fetchLocationData = async ({
    spreadsheetId,
    sheetName,
    type,
  }: {
    spreadsheetId: string
    sheetName: string
    type: LocationType
  }): Promise<LocationItem[]> => {
    const rows = await fetchData({ spreadsheetId, sheetName })
    return mapLocationRows(rows, type)
  }

  const fetchRCData = async ({
    spreadsheetId,
    sheetName,
  }: {
    spreadsheetId: string
    sheetName: string
  }): Promise<RadialCenter[]> => {
    const rows = await fetchData({ spreadsheetId, sheetName })
    return mapRadialCenterRows(rows)
  }

  return {
    fetchLocationData,
    fetchRCData,
  }
}
