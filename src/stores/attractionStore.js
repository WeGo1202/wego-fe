// src/stores/attractionStore.js
import { ref } from 'vue'
import api from '../api/axios'

const attractions = ref([]) // 관광지 전체 목록
const loaded = ref(false) // 이미 한 번 로드했는지
const loading = ref(false) // 로딩 중 여부
const error = ref(null) // 에러 객체

export function useAttractionStore() {
  const loadAttractions = async () => {
    // 이미 로딩 완료했거나 지금 로딩 중이면 또 호출 안 함
    if (loaded.value || loading.value) return

    loading.value = true
    error.value = null
    try {
      const res = await api.get('/api/map/attractions')
      attractions.value = res.data
      loaded.value = true

      // 원하면 캐시 (세션 기준)
      // sessionStorage.setItem('attractions', JSON.stringify(res.data));
    } catch (e) {
      console.error('[AttractionStore] load error', e)
      error.value = e
    } finally {
      loading.value = false
    }
  }

  return {
    attractions,
    loaded,
    loading,
    error,
    loadAttractions,
  }
}
