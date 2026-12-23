<template>
  <SimSection>
    <template #title>Locations</template>
    <template #notes>
      <div class="flex flex-col gap-4 lg:flex-row lg:justify-between">
        <p>Choose "Ancient Sites", "Impact Craters", or "Volcanoes".</p>
        <button
          class="inline-flex text-sky-800 underline decoration-sky-300 hover:decoration-sky-800"
          @click="uiStore.setView('locations')"
        >
          View Locations
        </button>
      </div>
    </template>
    <template #default>
      <div class="flex w-full lg:justify-center">
        <SelectLocations />
      </div>
    </template>
  </SimSection>
</template>

<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import SelectLocations from '@/components/SelectLocations.vue'
import SimSection from '@/components/SimSection.vue'

const uiStore = useUiStore()
</script>
