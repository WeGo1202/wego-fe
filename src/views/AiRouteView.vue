<template>
  <div class="ai-page">
    <!-- 상단 히어로 영역 -->
    <section class="ai-hero">
      <div class="container">
        <p class="badge bg-warning text-dark px-3 py-2 mb-3 rounded-pill">
          ✨ AI에게 맡기고 떠나는 여행
        </p>
        <h1 class="display-5 fw-bold mb-3">
          한 줄 질문으로<br class="d-md-none" />
          나만의 여행 코스를 만들어 보세요
        </h1>
        <p class="lead mb-0 text-light-50">
          “공주 2박 3일 졸업 여행코스 짜줘”, “부산 당일치기 데이트코스 추천해줘” 같은
          자연어 질문만 입력하면<br class="d-none d-lg-inline" />
          AI가 우리 서비스 DB에 있는 관광지만 골라서 루트를 구성해 줍니다.
        </p>
      </div>
    </section>

    <main class="container py-5">
      <div class="row g-4">
        <!-- 왼쪽: AI 요청 폼 -->
        <div class="col-lg-5">
          <div class="card ai-form-card">
            <div class="card-body">
              <h5 class="card-title fw-bold mb-3">AI에게 물어보기</h5>
              <p class="text-muted small mb-3">
                아래 질문을 자유롭게 작성해 보세요. <br />
                예) “공주로 2박 3일 졸업 여행 코스 추천해줘”
              </p>

              <form @submit.prevent="submitAiRequest">
                <!-- 질문 입력 -->
                <div class="mb-3">
                  <label class="form-label fw-semibold">여행 질문</label>
                  <textarea
                    v-model="query"
                    class="form-control"
                    rows="4"
                    placeholder="예) 공주로 2박 3일 졸업 여행을 가고 싶은데, 대표 관광지를 포함해서 코스를 추천해줘."
                  ></textarea>
                </div>

                <!-- 선택 옵션: 지역 / 일수 -->
                <div class="row g-3 mb-3">
                  <div class="col-sm-6">
                    <label class="form-label fw-semibold">선호 지역 (선택)</label>
                    <input
                      v-model="preferredRegion"
                      type="text"
                      class="form-control"
                      placeholder="예) 공주, 부산, 제주"
                    />
                  </div>
                  <div class="col-sm-6">
                    <label class="form-label fw-semibold">여행 일수 (선택)</label>
                    <select v-model.number="totalDaysHint" class="form-select">
                      <option :value="null">AI가 알아서</option>
                      <option :value="1">1일</option>
                      <option :value="2">2일</option>
                      <option :value="3">3일</option>
                      <option :value="4">4일</option>
                      <option :value="5">5일</option>
                    </select>
                  </div>
                </div>

                <!-- 프리셋 버튼들 -->
                <div class="mb-3">
                  <div class="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-secondary preset-btn"
                      @click="applyPreset('공주 2박 3일 졸업 여행코스 추천해줘', '공주', 3)"
                    >
                      공주 졸업 여행 (2박3일)
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-secondary preset-btn"
                      @click="applyPreset('부산 바다를 중심으로 1박 2일 여행코스 추천해줘', '부산', 2)"
                    >
                      부산 1박2일 바다
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-secondary preset-btn"
                      @click="applyPreset('제주도에서 드라이브 위주로 3일 여행코스를 추천해줘', '제주', 3)"
                    >
                      제주 드라이브 3일
                    </button>
                  </div>
                </div>

                <!-- 에러 메시지 -->
                <div v-if="error" class="alert alert-danger py-2 small">
                  {{ error }}
                </div>

                <!-- 액션 버튼 -->
                <div class="d-grid gap-2 mt-3">
                  <button
                    class="btn btn-warning btn-lg"
                    type="submit"
                    :disabled="loading"
                  >
                    <span v-if="!loading">AI에게 경로 추천 받기</span>
                    <span v-else>
                      <span class="spinner-border spinner-border-sm me-2"></span>
                      AI가 여행코스를 만드는 중…
                    </span>
                  </button>

                  <button
                    v-if="createdRoute"
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="resetForm"
                    :disabled="loading"
                  >
                    새 질문으로 다시 만들기
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- 오른쪽: 생성된 루트 미리보기 -->
        <div class="col-lg-7">
          <div v-if="!createdRoute" class="empty-preview text-center">
            <div class="empty-icon mb-3">🧭</div>
            <h5 class="fw-bold mb-2">아직 생성된 AI 루트가 없습니다</h5>
            <p class="text-muted mb-0">
              왼쪽에 여행에 대한 질문을 입력하고<br />
              <span class="fw-semibold">“AI에게 경로 추천 받기”</span> 버튼을 눌러보세요.
            </p>
          </div>

          <div v-else class="card route-preview-card">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h4 class="fw-bold mb-1">
                    {{ createdRoute.title || 'AI가 생성한 여행 코스' }}
                  </h4>
                  <div class="text-muted small">
                    총 {{ createdRoute.totalDays || dayGroups.length }}일 코스 ·
                    생성된 루트 ID #{{ createdRoute.id }}
                  </div>
                </div>
                <span
                  class="badge"
                  :class="createdRoute.isPublic ? 'bg-success' : 'bg-secondary'"
                >
                  {{ createdRoute.isPublic ? '공개 루트' : '비공개 루트' }}
                </span>
              </div>

              <p v-if="createdRoute.description" class="mb-3">
                {{ createdRoute.description }}
              </p>

              <!-- 일자별 일정 -->
              <div v-for="day in dayGroups" :key="day.dayIndex" class="mb-4">
                <h6 class="fw-bold mb-2">
                  Day {{ day.dayIndex }}
                </h6>
                <ul class="list-group small">
                  <li
                    v-for="rp in day.items"
                    :key="rp.id"
                    class="list-group-item d-flex align-items-start"
                  >
                    <div class="me-3 day-order-pill">
                      {{ rp.orderIndex }}
                    </div>
                    <div>
                      <div class="fw-semibold">
                        {{ rp.plan?.title || '이름 없는 장소' }}
                      </div>
                      <div class="text-muted">
                        {{ rp.plan?.location?.detailAddress || rp.plan?.description || '상세 정보 없음' }}
                      </div>
                    </div>
                  </li>
                </ul>
              </div>

              <!-- 액션 버튼: 상세 페이지 이동 / 지도에서 보기 등 -->
              <div class="d-flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  class="btn btn-primary"
                  @click="goToDetail"
                >
                  이 루트 상세 페이지로 이동
                </button>
                <RouterLink
                  class="btn btn-outline-secondary"
                  :to="{ path: '/map', query: { routeId: createdRoute.id } }"
                >
                  지도에서 루트 보기
                </RouterLink>
              </div>

              <p class="text-muted mt-3 mb-0 small">
                * 이 루트는 AI 추천을 기반으로 생성되었으며, 실제 일정에 맞게 자유롭게 수정할 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import axios from 'axios'

// 🔹 여기서 바로 axios 인스턴스 생성 (추가 파일 X)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
})

// JWT 토큰 자동 부착 (localStorage에 accessToken 있다고 가정)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

const router = useRouter()

// 폼 상태
const query = ref('')
const preferredRegion = ref('')
const totalDaysHint = ref(null)

const loading = ref(false)
const error = ref('')
const createdRoute = ref(null)

// Route.routePlans를 dayIndex 기준으로 묶어서 정렬
const dayGroups = computed(() => {
  if (!createdRoute.value || !createdRoute.value.routePlans) return []
  const groups = {}

  for (const rp of createdRoute.value.routePlans) {
    const day = rp.dayIndex ?? 1
    if (!groups[day]) groups[day] = []
    groups[day].push(rp)
  }

  return Object.keys(groups)
    .map((day) => ({
      dayIndex: Number(day),
      items: groups[day].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0),
      ),
    }))
    .sort((a, b) => a.dayIndex - b.dayIndex)
})

// 프리셋 버튼 클릭 시 값 세팅
const applyPreset = (qText, region, days) => {
  query.value = qText
  preferredRegion.value = region
  totalDaysHint.value = days
}

// 폼 리셋
const resetForm = () => {
  query.value = ''
  preferredRegion.value = ''
  totalDaysHint.value = null
  createdRoute.value = null
  error.value = ''
}

// AI 요청
const submitAiRequest = async () => {
  error.value = ''
  loading.value = true

  if (!query.value.trim()) {
    error.value = '여행에 대한 질문을 입력해 주세요.'
    loading.value = false
    return
  }

  try {
    const payload = {
      query: query.value.trim(),
      preferredRegion: preferredRegion.value || null,
      totalDaysHint: totalDaysHint.value || null,
    }

    const res = await api.post('/api/routes/ai', payload)
    createdRoute.value = res.data
  } catch (e) {
    console.error(e)
    error.value =
      e?.response?.data?.message ||
      'AI 경로 추천 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
  } finally {
    loading.value = false
  }
}

// 생성된 루트 상세 페이지로 이동
const goToDetail = () => {
  if (!createdRoute.value) return
  router.push({
    name: 'RouteDetail',
    params: { id: createdRoute.value.id },
  })
}
</script>

<style scoped>
.ai-page {
  min-height: 100vh;
  background: var(--gray-50);
}

.ai-hero {
  background: var(--gradient-primary);
  color: white;
  padding: 4rem 0 3rem;
  text-align: left;
  position: relative;
  overflow: hidden;
}

.ai-hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg width="60" height="60" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="30" r="2" fill="rgba(255,255,255,0.1)"/></svg>');
  opacity: 0.5;
}

.ai-hero .container {
  position: relative;
  z-index: 1;
}

.ai-hero .badge {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-size: 0.875rem;
  padding: 0.5rem 1.25rem;
}

.ai-hero h1 {
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1.2;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.ai-hero .lead {
  color: rgba(255, 255, 255, 0.95);
  font-size: 1.125rem;
  line-height: 1.8;
}

main {
  padding: 3rem 0;
}

.ai-form-card {
  border-radius: var(--radius-xl);
  border: none;
  box-shadow: var(--shadow-xl);
  background: white;
  transition: all var(--transition-base);
  border-top: 4px solid var(--primary);
}

.ai-form-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}

.ai-form-card .card-body {
  padding: 2rem;
}

.ai-form-card .card-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 1rem;
}

.form-control,
.form-select {
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  padding: 0.75rem 1rem;
  transition: all 0.2s ease;
}

.form-control:focus,
.form-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.preset-btn {
  border-radius: var(--radius-full);
  border: 2px solid var(--gray-300);
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.preset-btn:hover {
  border-color: var(--primary);
  background: var(--gradient-primary);
  color: white;
  transform: translateY(-3px) scale(1.05);
  box-shadow: var(--shadow-md);
}

.route-preview-card {
  border-radius: var(--radius-xl);
  border: none;
  box-shadow: var(--shadow-xl);
  background: white;
  transition: all var(--transition-base);
  border-top: 4px solid var(--primary-light);
}

.route-preview-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}

.route-preview-card .card-body {
  padding: 2rem;
}

.empty-preview {
  border-radius: var(--radius-xl);
  padding: 4rem 2rem;
  background: linear-gradient(135deg, #ffffff 0%, #f0f4ff 100%);
  box-shadow: var(--shadow-lg);
  border: 2px dashed var(--gray-300);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.day-order-pill {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
  flex-shrink: 0;
  box-shadow: var(--shadow-sm);
}

.list-group-item {
  border: none;
  border-bottom: 1px solid var(--gray-100);
  padding: 1rem;
  transition: all 0.2s ease;
}

.list-group-item:hover {
  background: var(--gray-50);
}

.text-light-50 {
  color: rgba(255, 255, 255, 0.9) !important;
}

@media (max-width: 768px) {
  .ai-hero {
    padding: 3rem 0 2rem;
  }
  
  .ai-hero h1 {
    font-size: 1.75rem;
  }
  
  .ai-hero .lead {
    font-size: 1rem;
  }
}
</style>
