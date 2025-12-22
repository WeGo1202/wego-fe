<template>
  <div class="container py-4">
    <h3 class="mb-3">내 여행 계획</h3>

    <!-- 상태 표시 -->
    <div v-if="loading" class="text-center py-4">불러오는 중...</div>
    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- 목록 -->
    <div v-else>
      <div v-if="!plans.length" class="text-muted">
        아직 저장된 여행 계획이 없습니다.
      </div>

      <div class="row g-3" v-else>
        <div
          v-for="plan in plans"
          :key="plan.id"
          class="col-md-4"
        >
          <div class="card h-100 shadow-sm">
            <img
              v-if="plan.thumbnail"
              :src="plan.thumbnail"
              class="card-img-top"
              alt="thumbnail"
              style="object-fit: cover; height: 160px"
            />
            <div v-else class="card-img-top d-flex align-items-center justify-content-center bg-light"
                 style="height: 160px;">
              <span class="text-muted small">썸네일 없음</span>
            </div>

            <div class="card-body">
              <h5 class="card-title">{{ plan.title }}</h5>
              <p class="card-text small text-muted mb-1">
                {{ plan.description }}
              </p>

              <p class="card-text small mb-1" v-if="plan.location">
                <strong>장소:</strong>
                {{ plan.location.name }}
              </p>
              <p class="card-text small mb-1" v-if="plan.location">
                <strong>주소:</strong>
                {{ plan.location.sido }}
                {{ plan.location.gugun }}
                {{ plan.location.town }}
              </p>

              <p class="card-text small mb-1" v-if="plan.period">
                <strong>기간:</strong> {{ plan.period }}일
              </p>
              <p class="card-text small">
                <strong>공개 여부:</strong>
                <span v-if="plan.public || plan.isPublic">공개</span>
                <span v-else>비공개</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1400px;
  padding: 2rem 1.5rem;
}

h3 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 1.5rem;
}

.card {
  border: none;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow);
  transition: all 0.3s ease;
  overflow: hidden;
  height: 100%;
}

.card:hover {
  transform: translateY(-10px) scale(1.03);
  box-shadow: var(--shadow-hover);
  border-top: 4px solid var(--primary);
}

.card-img-top {
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.card:hover .card-img-top {
  transform: scale(1.15);
  filter: brightness(1.1);
}

.card-body {
  padding: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.75rem;
}

.card-text {
  color: var(--gray-600);
  font-size: 0.9375rem;
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.card-text strong {
  color: var(--gray-900);
  font-weight: 600;
}
</style>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/axios'

const plans = ref([])
const loading = ref(true)
const error = ref('')

const loadMyPlans = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('/api/plans/me')
    plans.value = res.data
  } catch (e) {
    console.error('[MyPlansView] /api/plans/me 에러', e)
    if (e.response?.status === 401) {
      error.value = '로그인이 필요합니다.'
    } else {
      error.value = '내 여행 계획을 불러오는 중 오류가 발생했습니다.'
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadMyPlans()
})
</script>
