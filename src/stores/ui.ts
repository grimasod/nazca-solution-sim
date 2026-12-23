import { defineStore } from 'pinia'
import type { UiView } from '@/types/simulation'

interface UiState {
  view: UiView
}

export const useUiStore = defineStore('ui', {
  state: (): UiState => ({
    view: '',
  }),
  actions: {
    setView(newView: UiView = '') {
      this.view = newView
    },
  },
})
