import type LatLon from 'geodesy/latlon-nvector-spherical.js'

export type LocationType = 'site' | 'impact-crater' | 'volcano'

export type RadialMode = 'random' | 'fixed'

export type UiView = '' | 'locations' | 'radials'

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface LocationItem {
  name: string
  type: LocationType
  tags: string[]
  isUsedInSim: boolean
  isUsedInSimCustom: boolean
  isUsedInSimCustomAll: boolean
  location: GeoPoint
  latlon: LatLon
  link: string
}

export interface GreatCircle {
  name: string
  angle: number
}

export interface RadialCenter {
  name: string
  location: GeoPoint
  latlon: LatLon
  greatCircles: GreatCircle[]
}

export interface SimulatedGreatCircle {
  angle: number
}

export interface SimulatedRadialCenter {
  latlon: LatLon
  greatCircles: SimulatedGreatCircle[]
}

export interface SingleGreatCircleSelection {
  rcName: string
  gcName: string
}

export interface SimulationResult {
  bandwidth: number
  nazcaHits: number
  simHitTotalList: number[]
  maxHits: number
  minHits: number
  sumTotalHits: number
  mean: number
  sumSqrDiff: number
  variance: number
  standardDeviation: number
  probability: number
}

export interface RandomGenerators {
  randomLatitude: () => number
  randomLongitude: () => number
  randomAngle: () => number
}
