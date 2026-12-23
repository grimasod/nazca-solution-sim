<template>
  <div class="flex flex-col gap-10">
    <SimLocations />
    <SimRadials />
    <SimRuns />
    <SimBandWidth />
    <SimButton @start="startSimulation" />
    <SimResults />
    <ProgressIndicator
      :all-bandwidths="allBandwidths"
      :bandwidth-count="bandwidthCount"
      :percent-complete="blockRunCount"
      @cancel="cancelRequested = true"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, toRaw } from 'vue'
import ProgressIndicator from '@/components/ProgressIndicator.vue'
import SimLocations from '@/components/SimLocations.vue'
import SimRadials from '@/components/SimRadials.vue'
import SimRuns from '@/components/SimRuns.vue'
import SimBandWidth from '@/components/SimBandWidth.vue'
import SimButton from '@/components/SimButton.vue'
import SimResults from '@/components/SimResults.vue'
import { useRandomGenerators } from '@/composables'
import { useSimulationStore } from '@/stores/simulation'
import { useRadialCentersStore } from '@/stores/radial-centers'
import { useLocationStore } from '@/stores/locations'
import {
  calculateHits,
  computeBlockSchedule,
  computeSimulationStats,
  generateSimulatedRadialCenters,
  parseBandwidths,
} from '@/simulation/engine'
import type { LocationItem, RadialCenter } from '@/types/simulation'

const simulationStore = useSimulationStore()
const radialCentersStore = useRadialCentersStore()
const locationStore = useLocationStore()

const rng = useRandomGenerators()

const allBandwidths = ref<number[]>([])
const bandwidthCount = ref(0)
const blockRunCount = ref(0)
const cancelRequested = ref(false)

let radialCenters: RadialCenter[] = []
let locations: LocationItem[] = []
let blockSize = 0
let remainder = 0
let isRadialsFixed = false

let nazcaHits = 0
let simHitTotalList: number[] = []
let bandwidth = 0
let distMeters = 0
let remainderBlockIsDone = false

const setRunning = (status: boolean) => {
  simulationStore.setIsRunning(status)
}

const startSimulation = () => {
  const runs = Math.abs(Math.trunc(simulationStore.runs))
  radialCenters = toRaw(radialCentersStore.getSelectedRadialCenters)
  locations = locationStore.getSelectedLocations.map((t) => toRaw(t))
  const parsedBandwidths = parseBandwidths(simulationStore.bandwidth)

  if (locations.length > 0 && radialCenters.length > 0 && runs > 0 && parsedBandwidths.length > 0) {
    setRunning(true)
    bandwidthCount.value = 0
    allBandwidths.value = parsedBandwidths
    const schedule = computeBlockSchedule(runs)
    blockSize = schedule.blockSize
    remainder = schedule.remainder
    isRadialsFixed = simulationStore.radialsIsRandom === 'fixed'
    cancelRequested.value = false
    simulationStore.setResults([])
    setTimeout(runSimulation, 1)
  }
}

const runSimulation = () => {
  const nextBandwidth = allBandwidths.value[bandwidthCount.value]
  if (nextBandwidth === undefined) {
    setRunning(false)
    return
  }

  bandwidth = nextBandwidth
  distMeters = (bandwidth / 2) * 1000
  simHitTotalList = []
  blockRunCount.value = 0
  remainderBlockIsDone = false

  nazcaHits = calculateHits(radialCenters, locations, distMeters)

  doSimulationRun()
}

const doSimulationRun = () => {
  if (cancelRequested.value) {
    simulationStore.setResults([])
    setRunning(false)
    return
  }

  let runsThisBlock = 0

  if (blockSize > 0 && blockRunCount.value < 100) {
    runsThisBlock = blockSize
    blockRunCount.value++
  } else if (remainder > 0 && !remainderBlockIsDone) {
    runsThisBlock = remainder
    remainderBlockIsDone = true
  }

  if (runsThisBlock > 0) {
    for (let i = 0; i < runsThisBlock; i++) {
      const simRCs = generateSimulatedRadialCenters(radialCenters, isRadialsFixed, rng)
      simHitTotalList.push(calculateHits(simRCs, locations, distMeters))
    }
    setTimeout(doSimulationRun, 1)
  } else {
    endSimulation()
  }
}

const endSimulation = () => {
  simulationStore.addResults(
    computeSimulationStats({
      bandwidth,
      nazcaHits,
      simHitTotalList,
    }),
  )

  if (bandwidthCount.value + 1 < allBandwidths.value.length) {
    bandwidthCount.value++
    setTimeout(runSimulation, 1)
  } else {
    setRunning(false)
  }
}
</script>
