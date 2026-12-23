<template>
  <SimSection>
    <template #title>Results</template>
    <template #notes>
      <div class="flex flex-col gap-4">
        <ul>
          <li>
            <span class="uppercase font-bold">Nazca</span> The number of locations that the Nazca
            lines transect at the specified Great Circle Width
          </li>
          <li>
            <span class="uppercase font-bold">Sim Results</span> The list of results of the
            simulation, one for each run. These can be copied and pasted into a statistics
            calculator to verify the calculations.
          </li>
          <li>
            <span class="uppercase font-bold">p-value</span>
            Using the list of simulation results, this is the probability of results from the random
            data being as extreme or more extreme than the data actually observed for the Nazca
            lines. For example a value of <em>0.01</em> is the same as saying
            <em>One in a hundred</em>.
          </li>
        </ul>
        <p class="font-semibold">
          Anything less than 0.001 (1 in 1000) for any Great Circle width should be considered
          sufficient proof that the Nazca lines do actually represent a map.
        </p>
      </div>
    </template>
    <template #default>
      <div v-if="simulationStore.results.length > 0" class="flex w-full lg:justify-center">
        <ResultSet
          v-for="(resultsSet, resultsSetIndex) in simulationStore.results"
          :key="resultsSetIndex"
          :results="resultsSet"
        />
      </div>
    </template>
  </SimSection>
  <SimSection>
    <template #title>Result Graph</template>
    <template #notes>
      <div ref="resultsOutputRef" class="flex flex-col gap-4">
        <p>The graph plots all the simulation results:</p>
        <ul>
          <li>A higher column shows that more simulation runs gave that particular result.</li>
          <li>
            By comparing the Nazca result, we get a visual indication of how likely it could occur
            randomly.
          </li>
          <li>
            The further to the right, the less likely it is to be by chance and more likely to be by
            design.
          </li>
        </ul>
        <p>
          Ideally a bell-shaped curve is displayed, indicating normal probability distribution,
          which we are assuming in our probability calculations.
        </p>
      </div>
    </template>
    <template #default>
      <GChart
        v-if="chartDataRaw"
        type="Histogram"
        :data="chartDataFormatted"
        :options="chartOptions"
        @ready="onChartReady"
      />
    </template>
  </SimSection>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import ResultSet from '@/components/ResultSet.vue'
import { GChart } from 'vue-google-charts'
import { useSimulationStore } from '@/stores/simulation'
import SimSection from '@/components/SimSection.vue'

interface GoogleVisualizationApi {
  visualization: {
    arrayToDataTable: (data: (string | number)[][]) => unknown
  }
}

const simulationStore = useSimulationStore()

const resultsOutputRef = ref<HTMLDivElement | null>(null)
const chartDataRaw = ref<(string | number)[][] | null>(null)
const chartDataFormatted = ref<unknown>(null)

const chartOptions = {
  title: 'Frequency of result',
  legend: { position: 'none' },
  chartArea: { width: 401 },
  bar: { gap: 0 },
  histogram: {
    bucketSize: 1,
    maxNumBuckets: 500,
  },
}

const onChartReady = (_chart: unknown, google: GoogleVisualizationApi) => {
  if (chartDataRaw.value) {
    chartDataFormatted.value = google.visualization.arrayToDataTable(chartDataRaw.value)
  }
}

watch(
  () => simulationStore.isRunning,
  () => {
    if (simulationStore.isRunning) {
      chartDataRaw.value = null
      chartDataFormatted.value = null
    } else {
      if (simulationStore.results.length > 0) {
        resultsOutputRef.value?.scrollIntoView({ behavior: 'smooth' })
      }
      const singleResult =
        simulationStore.results.length === 1 ? simulationStore.results[0] : undefined
      chartDataRaw.value = singleResult
        ? [
            ['Run', 'Result'],
            ...singleResult.simHitTotalList.map((cur, i): [string, number] => [`run-${i + 1}`, cur]),
          ]
        : null
    }
  },
)
</script>
