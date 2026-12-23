<template>
  <SimSection>
    <template #title>Radials</template>
    <template #notes>
      <div class="flex lg:justify-end">
        <button
          class="inline-flex text-sky-800 underline decoration-sky-300 hover:decoration-sky-800"
          @click="uiStore.setView('radials')"
        >
          View Radials
        </button>
      </div>
    </template>
    <template #default>
      <div class="flex w-full lg:justify-center">
        <span v-if="radialCentersStore.getSelectedRadialCenters" class="font-bold text-red-600">
          {{ radialCentersStore.getSelectedRadialCenters.length }} Radial Centers [{{
            radialCentersStore.getSelectedRadialCenters
              .map((rc) => rc.greatCircles.length)
              .join(', ')
          }}]
        </span>
      </div>
    </template>
  </SimSection>
</template>

<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import SimSection from '@/components/SimSection.vue'
import { useRadialCentersStore } from '@/stores/radial-centers'

const uiStore = useUiStore()
const radialCentersStore = useRadialCentersStore()
</script>
