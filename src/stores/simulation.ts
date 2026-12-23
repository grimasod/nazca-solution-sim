import { defineStore } from 'pinia'
import { useLocationStore } from '@/stores/locations'
import type {
  LocationType,
  RadialMode,
  SimulationResult,
  SingleGreatCircleSelection,
} from '@/types/simulation'

interface SimulationState {
  selectionType: LocationType
  selectionIsCustom: boolean
  radialsIsRandom: RadialMode
  singleGreatCircle: SingleGreatCircleSelection | null
  runs: number
  bandwidth: string
  isRunning: boolean
  results: SimulationResult[]
}

export const useSimulationStore = defineStore('simulation', {
  state: (): SimulationState => ({
    selectionType: 'site',
    selectionIsCustom: false,
    radialsIsRandom: 'random',
    singleGreatCircle: null,
    runs: 100,
    bandwidth: '30',
    isRunning: false,
    results: [],
  }),
  getters: {
    getTypeIsSites(): boolean {
      return this.selectionType === 'site'
    },
    getTypeIsCraters(): boolean {
      return this.selectionType === 'impact-crater'
    },
    getTypeIsVolcanoes(): boolean {
      return this.selectionType === 'volcano'
    },
  },
  actions: {
    setSelectionType(selectionType: LocationType) {
      const locationStore = useLocationStore()
      this.selectionType = selectionType
      void locationStore.fetchLocations()
    },
    setRadialsIsRandom(isRandom: RadialMode) {
      this.radialsIsRandom = isRandom
    },
    setRuns(runs: number) {
      this.runs = runs
    },
    setBandwidth(bandwidth: string) {
      this.bandwidth = bandwidth
    },
    setIsRunning(status: boolean) {
      this.isRunning = status
    },
    setResults(results: SimulationResult[]) {
      this.results = results
    },
    addResults(resultSet: SimulationResult) {
      this.results.push(resultSet)
    },
  },
})
