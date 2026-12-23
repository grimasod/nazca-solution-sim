import { defineStore } from 'pinia'
import { useSimulationStore } from '@/stores/simulation'
import { useFetchGoogleSheets } from '@/composables/useFetchGoogleSheets'
import type { RadialCenter } from '@/types/simulation'

interface RadialCentersState {
  radialCenters: RadialCenter[]
}

export const useRadialCentersStore = defineStore('radial-centers', {
  state: (): RadialCentersState => ({
    radialCenters: [],
  }),
  getters: {
    getSelectedRadialCenters(): RadialCenter[] {
      const simulationStore = useSimulationStore()
      const singleGreatCircle = simulationStore.singleGreatCircle
      return singleGreatCircle
        ? this.radialCenters
            .filter((radial) => radial.name === singleGreatCircle.rcName)
            .map((radial) => ({
              ...radial,
              greatCircles: radial.greatCircles.filter(
                (gc) => gc.name === singleGreatCircle.gcName,
              ),
            }))
        : this.radialCenters
    },
  },
  actions: {
    async fetchRadialCenters() {
      const { fetchRCData } = useFetchGoogleSheets()
      this.radialCenters = await fetchRCData({
        spreadsheetId: import.meta.env.VITE_RC_SHEET_ID,
        sheetName: import.meta.env.VITE_RC_SHEET_NAME,
      })
    },
  },
})
