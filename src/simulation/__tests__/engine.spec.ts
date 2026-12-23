import { describe, expect, it } from 'vitest'
import LatLon from 'geodesy/latlon-nvector-spherical.js'
import {
  calculateHits,
  computeBlockSchedule,
  computeSimulationStats,
  generateSimulatedRadialCenters,
  parseBandwidths,
} from '@/simulation/engine'
import type { LocationItem, RadialCenter, RandomGenerators } from '@/types/simulation'

const makeLocation = (name: string, lat: number, lon: number): Pick<LocationItem, 'name' | 'latlon'> => ({
  name,
  latlon: new LatLon(lat, lon),
})

const makeRadialCenter = (name: string, lat: number, lon: number, angles: number[]): RadialCenter => ({
  name,
  location: { latitude: lat, longitude: lon },
  latlon: new LatLon(lat, lon),
  greatCircles: angles.map((angle, idx) => ({ name: `GC-${idx + 1}`, angle })),
})

describe('parseBandwidths', () => {
  it('parses valid comma-separated positive numbers and ignores blanks/non-numeric entries', () => {
    expect(parseBandwidths('30, 35, 40')).toEqual([30, 35, 40])
    expect(parseBandwidths('15, , -5, abc, 0, 25.5')).toEqual([15, 25.5])
  })
})

describe('computeBlockSchedule', () => {
  it('runs small counts in a single remainder block', () => {
    expect(computeBlockSchedule(100)).toEqual({ blockSize: 0, remainder: 100 })
    expect(computeBlockSchedule(25)).toEqual({ blockSize: 0, remainder: 25 })
  })

  it('splits runs > 100 into 100 progress blocks plus remainder', () => {
    expect(computeBlockSchedule(1050)).toEqual({ blockSize: 10, remainder: 50 })
    expect(computeBlockSchedule(1000)).toEqual({ blockSize: 10, remainder: 0 })
  })
})

describe('calculateHits', () => {
  it('counts locations lying within distMeters of a great circle', () => {
    // Equator great circle: starts at (0, 0) heading 90° East
    const rcs = [makeRadialCenter('RC1', 0, 0, [90])]
    const locations = [
      makeLocation('On Equator', 0, 10),
      makeLocation('Near Equator (~11km)', 0.1, 20),
      makeLocation('Far North (~111km)', 1.0, 20),
    ]

    // Half-width 15km = 15_000m (30km bandwidth)
    expect(calculateHits(rcs, locations, 15_000)).toBe(2)
  })

  it('counts each location at most once per radial center even if multiple great circles hit it', () => {
    const rcs = [makeRadialCenter('RC1', 0, 0, [90, 90.01])]
    const locations = [makeLocation('On Equator', 0, 10)]

    expect(calculateHits(rcs, locations, 15_000)).toBe(1)
  })

  it('counts the same location again when hit by a different radial center', () => {
    const rcs = [
      makeRadialCenter('RC1', 0, 0, [90]),
      makeRadialCenter('RC2', 0, 5, [90]),
    ]
    const locations = [makeLocation('On Equator', 0, 10)]

    expect(calculateHits(rcs, locations, 15_000)).toBe(2)
  })
})

describe('generateSimulatedRadialCenters', () => {
  it('uses randomLongitude (not randomLatitude) for longitude in random mode', () => {
    const rng: RandomGenerators = {
      randomLatitude: () => 12.345,
      randomLongitude: () => -145.678,
      randomAngle: () => 42,
    }
    const rcs = [makeRadialCenter('RC1', -14, -75, [10, 20])]
    const sim = generateSimulatedRadialCenters(rcs, false, rng)

    expect(sim).toHaveLength(1)
    expect(sim[0]!.latlon.lat).toBeCloseTo(12.345, 3)
    expect(sim[0]!.latlon.lon).toBeCloseTo(-145.678, 3)
    expect(sim[0]!.greatCircles).toEqual([{ angle: 42 }, { angle: 42 }])
  })

  it('places rG antipodal to the second radial center in random mode', () => {
    let call = 0
    const lats = [10, 20]
    const lons = [30, 40]
    const rng: RandomGenerators = {
      randomLatitude: () => lats[call] ?? 0,
      randomLongitude: () => lons[call++] ?? 0,
      randomAngle: () => 90,
    }
    const rcs = [
      makeRadialCenter('RC0', 0, 0, [0]),
      makeRadialCenter('RC1', 0, 0, [0]),
      makeRadialCenter('rG', 0, 0, [0]),
    ]
    const sim = generateSimulatedRadialCenters(rcs, false, rng)

    expect(sim[2]!.latlon.lat).toBeCloseTo(-20, 3)
    expect(sim[2]!.latlon.lon).toBeCloseTo(-140, 3)
  })

  it('preserves fixed coordinates while still randomizing great-circle angles', () => {
    const rng: RandomGenerators = {
      randomLatitude: () => 50,
      randomLongitude: () => 100,
      randomAngle: () => 123,
    }
    const rcs = [makeRadialCenter('RC1', -14.7, -75.1, [10])]
    const sim = generateSimulatedRadialCenters(rcs, true, rng)

    expect(sim[0]!.latlon.lat).toBeCloseTo(-14.7, 3)
    expect(sim[0]!.latlon.lon).toBeCloseTo(-75.1, 3)
    expect(sim[0]!.greatCircles).toEqual([{ angle: 123 }])
  })
})

describe('computeSimulationStats', () => {
  it('computes mean, variance, standard deviation, and Gaussian p-value accurately', () => {
    const result = computeSimulationStats({
      bandwidth: 30,
      nazcaHits: 12,
      simHitTotalList: [4, 6, 8, 6, 6],
    })

    expect(result.minHits).toBe(4)
    expect(result.maxHits).toBe(8)
    expect(result.sumTotalHits).toBe(30)
    expect(result.mean).toBeCloseTo(6, 6)
    expect(result.sumSqrDiff).toBeCloseTo(8, 6)
    expect(result.variance).toBeCloseTo(1.6, 6)
    expect(result.standardDeviation).toBeCloseTo(Math.sqrt(1.6), 6)
    expect(result.probability).toBeGreaterThan(0)
    expect(result.probability).toBeLessThan(0.0001)
  })

  it('handles zero variance without throwing (regression for null distribution)', () => {
    const result = computeSimulationStats({
      bandwidth: 30,
      nazcaHits: 5,
      simHitTotalList: [5, 5, 5],
    })

    expect(result.variance).toBe(0)
    expect(result.standardDeviation).toBe(0)
    expect(result.probability).toBe(0)
  })
})
