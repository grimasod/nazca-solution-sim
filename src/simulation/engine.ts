import LatLon from 'geodesy/latlon-nvector-spherical.js'
import Gaussian from 'gaussian'
import type {
  LocationItem,
  RadialCenter,
  RandomGenerators,
  SimulatedRadialCenter,
  SimulationResult,
} from '@/types/simulation'

export interface BlockSchedule {
  blockSize: number
  remainder: number
}

export function parseBandwidths(input: string): number[] {
  return input
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isFinite(item) && item > 0)
}

export function computeBlockSchedule(runs: number): BlockSchedule {
  const safeRuns = Math.max(0, Math.trunc(Math.abs(runs)))
  return {
    blockSize: safeRuns > 100 ? Math.trunc(safeRuns / 100) : 0,
    remainder: safeRuns > 100 ? safeRuns % 100 : safeRuns,
  }
}

export function generateSimulatedRadialCenters(
  radialCenters: RadialCenter[],
  isRadialsFixed: boolean,
  rng: RandomGenerators,
): SimulatedRadialCenter[] {
  const simRCs: SimulatedRadialCenter[] = []

  for (const rc of radialCenters) {
    let latlon: LatLon
    if (isRadialsFixed) {
      latlon = new LatLon(rc.location.latitude, rc.location.longitude)
    } else if (rc.name === 'rG' && simRCs[1]) {
      // Antipodal to the second radial center when present
      const paired = simRCs[1].latlon
      const antipodalLon = paired.lon > 0 ? paired.lon - 180 : paired.lon + 180
      latlon = new LatLon(-paired.lat, Math.round(antipodalLon))
    } else {
      latlon = new LatLon(rng.randomLatitude(), rng.randomLongitude())
    }

    simRCs.push({
      greatCircles: rc.greatCircles.map(() => ({ angle: rng.randomAngle() })),
      latlon,
    })
  }

  return simRCs
}

export function calculateHits(
  radialCenters: Pick<RadialCenter | SimulatedRadialCenter, 'latlon' | 'greatCircles'>[],
  locations: Pick<LocationItem, 'name' | 'latlon'>[],
  distMeters: number,
): number {
  let totalHitCount = 0

  for (const rc of radialCenters) {
    if (!rc.latlon) {
      throw new Error('latlon is Required')
    }

    const hitTargets = new Set<string>()

    for (const gc of rc.greatCircles) {
      for (const location of locations) {
        if (!hitTargets.has(location.name)) {
          const distance = Math.abs(location.latlon.crossTrackDistanceTo(rc.latlon, gc.angle))
          if (distance <= distMeters) {
            hitTargets.add(location.name)
            totalHitCount += 1
          }
        }
      }
    }
  }

  return totalHitCount
}

export function computeSimulationStats(params: {
  bandwidth: number
  nazcaHits: number
  simHitTotalList: number[]
}): SimulationResult {
  const { bandwidth, nazcaHits, simHitTotalList } = params
  const runs = simHitTotalList.length

  if (runs === 0) {
    return {
      bandwidth,
      nazcaHits,
      simHitTotalList: [],
      maxHits: 0,
      minHits: 0,
      sumTotalHits: 0,
      mean: 0,
      sumSqrDiff: 0,
      variance: 0,
      standardDeviation: 0,
      probability: 0,
    }
  }

  let maxHits = simHitTotalList[0]!
  let minHits = simHitTotalList[0]!
  let sumTotalHits = 0

  for (const cur of simHitTotalList) {
    if (cur > maxHits) maxHits = cur
    if (cur < minHits) minHits = cur
    sumTotalHits += cur
  }

  const mean = sumTotalHits / runs
  const sumSqrDiff = simHitTotalList.reduce((prev, cur) => prev + Math.pow(cur - mean, 2), 0)
  const variance = sumSqrDiff / runs
  const distribution = variance > 0 ? Gaussian(mean, variance) : null
  const probability = distribution ? 1 - distribution.cdf(nazcaHits) : 0

  return {
    bandwidth,
    nazcaHits,
    simHitTotalList: [...simHitTotalList],
    maxHits,
    minHits,
    sumTotalHits,
    mean,
    sumSqrDiff,
    variance,
    standardDeviation: distribution ? distribution.standardDeviation : 0,
    probability,
  }
}
