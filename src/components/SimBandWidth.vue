<template>
  <SimSection>
    <template #title>Great Circle Width</template>
    <template #notes>
      <p>
        Enter the Great Circle Width. A higher value will result in more locations getting crossed,
        by both the Nazca lines and the simulation lines.
      </p>
      <p>
        Multiple runs can be done by listing multiple bandwidths separated by a comma, like
        "30,35,40". In this case, the graph of results is not generated.
      </p>
    </template>
    <template #default>
      <div class="flex w-full lg:justify-center">
        <div
          class="border border-red-600 rounded text-red-600 divide-x divide-red-600 inline-flex lg:flex"
        >
          <input
            id="bandwidth"
            v-model="bandwidth"
            name="bandwidth"
            class="w-24 rounded-l px-3 py-2 lg:grow lg:w-auto"
          />
          <span class="bg-gray-100 px-3 py-2"> km (width of great circles) </span>
        </div>
      </div>
    </template>
  </SimSection>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSimulationStore } from '@/stores/simulation'
import SimSection from '@/components/SimSection.vue'

const simulationStore = useSimulationStore()

const bandwidth = computed({
  get(): string {
    return simulationStore.bandwidth
  },
  set(val: string) {
    simulationStore.setBandwidth(val)
  },
})
</script>
