declare module 'geodesy/latlon-nvector-spherical.js' {
  export default class LatLon {
    lat: number
    lon: number
    constructor(lat: number, lon: number)
    crossTrackDistanceTo(pathStart: LatLon, pathBrngEnd: number | LatLon, radius?: number): number
  }
}

declare module 'vue-google-charts' {
  import type { DefineComponent } from 'vue'
  export const GChart: DefineComponent<{
    type: string
    data?: unknown
    options?: Record<string, unknown>
    settings?: Record<string, unknown>
  }>
}
