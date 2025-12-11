<template>
  <div class="container py-4" v-if="attraction">
    <h4 class="mb-1">{{ attraction.title }}</h4>
    <p class="text-muted small mb-2">
      {{ attraction.addr1 }} {{ attraction.addr2 || '' }}
    </p>
    <p class="small mb-2">
      위도: {{ attraction.latitude }} / 경도: {{ attraction.longitude }}
    </p>
    <div v-if="attraction.imageUrl" class="mb-3">
      <img
        :src="attraction.imageUrl"
        :alt="attraction.title"
        class="img-fluid rounded"
      />
    </div>
    <p class="mb-0">
      전화번호: {{ attraction.tel || '정보 없음' }}
    </p>
  </div>

  <div v-else class="container py-5 text-center">
    <div v-if="loading">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">로딩 중...</span>
      </div>
    </div>
    <div v-else class="alert alert-danger">
      {{ error || '관광지 정보를 불러오지 못했습니다.' }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api/axios'

const vueRoute = useRoute()
const id = Number(vueRoute.params.id)

const attraction = ref(null)
const loading = ref(false)
const error = ref(null)

const fetchAttraction = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await api.get(`/api/map/attractions/${id}`)
    attraction.value = res.data
  } catch (e) {
    console.error(e)
    error.value = '관광지 정보를 불러오는 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAttraction()
})
</script>
