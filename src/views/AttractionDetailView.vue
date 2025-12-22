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

<style scoped>
.container {
  max-width: 1000px;
  padding: 2rem 1.5rem;
}

h4 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.75rem;
}

.card {
  border: none;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  background: white;
  transition: all var(--transition-base);
  border-top: 4px solid var(--primary);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}

.card-body {
  padding: 2rem;
}

.img-fluid {
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  width: 100%;
  height: auto;
  max-height: 500px;
  object-fit: cover;
  transition: all var(--transition-slow);
}

.card:hover .img-fluid {
  transform: scale(1.05);
  filter: brightness(1.1);
}

.text-muted {
  color: var(--gray-600);
  font-size: 0.9375rem;
}

p {
  color: var(--gray-700);
  line-height: 1.8;
  margin-bottom: 0.75rem;
}

.alert {
  border-radius: var(--radius-md);
  border: none;
  padding: 1.5rem;
}
</style>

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
