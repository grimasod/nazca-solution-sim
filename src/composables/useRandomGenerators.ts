import type { RandomGenerators } from '@/types/simulation'

export function useRandomGenerators(): RandomGenerators {
  const random3Places = (pMax: number, pMin: number): number => {
    const max1000 = pMax * 1000
    const min1000 = pMin * 1000
    return (Math.round(Math.random() * (max1000 - min1000)) + min1000) / 1000
  }

  const randomLatitude = (): number => {
    return random3Places(90, -90)
  }

  const randomLongitude = (): number => {
    return random3Places(180, -180)
  }

  const randomAngle = (): number => {
    return random3Places(360, 0)
  }

  return { randomLatitude, randomLongitude, randomAngle }
}
