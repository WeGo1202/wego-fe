<template>
  <div class="container py-4">
    <!-- 헤더 -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h4 class="mb-1">공개 루트 게시판</h4>
        <p class="text-muted small mb-0">
          다른 사용자가 만든 여행 코스를 구경하고, 마음에 들면 좋아요를 눌러보세요.
        </p>
      </div>

      <!-- 정렬 선택 -->
      <div class="btn-group">
        <button
          type="button"
          class="btn btn-sm"
          :class="sort.value === 'latest' ? 'btn-primary' : 'btn-outline-primary'"
          @click="changeSort('latest')"
        >
          최신순
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="sort.value === 'popular' ? 'btn-primary' : 'btn-outline-primary'"
          @click="changeSort('popular')"
        >
          인기순
        </button>
      </div>
    </div>

    <!-- 리스트 영역 -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">로딩 중...</span>
      </div>
    </div>

    <div v-else>
      <div v-if="error" class="alert alert-danger">
        {{ error }}
      </div>

      <div v-if="routes.length === 0" class="text-center text-muted py-5">
        아직 공개된 루트가 없습니다. 😢
      </div>

      <div v-else class="row g-3">
        <div
          v-for="route in routes"
          :key="route.id"
          class="col-12 col-md-6 col-lg-4"
        >
          <div class="card h-100 shadow-sm">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title mb-1">
                {{ route.title }}
              </h5>
              <p class="card-subtitle text-muted small mb-2">
                {{ route.ownerName }} · {{ formatDate(route.createdAt) }}
              </p>
              <p class="card-text small text-truncate-3 mb-2">
                {{ route.description || '설명이 없습니다.' }}
              </p>

              <p class="small text-muted mb-2">
                여행일수: <strong>{{ route.totalDays || 1 }}</strong>일
              </p>

              <div class="mt-auto d-flex justify-content-between align-items-center">
                <!-- 좋아요 -->
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger d-flex align-items-center"
                  @click.stop="toggleLike(route)"
                  :disabled="likeLoadingId === route.id || route.isGuest"
                >
                  <span class="me-1">
                    <span v-if="route.liked">♥</span>
                    <span v-else>♡</span>
                  </span>
                  <span>{{ route.likeCount }}</span>
                </button>

                <!-- 상세 이동 -->
                <button
                  type="button"
                  class="btn btn-sm btn-outline-secondary"
                  @click="goToDetail(route.id)"
                >
                  상세 보기
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 페이지네이션 -->
      <nav v-if="pageInfo.totalPages > 1" class="mt-4 d-flex justify-content-center">
        <ul class="pagination pagination-sm mb-0">
          <li
            class="page-item"
            :class="{ disabled: pageInfo.page === 0 }"
          >
            <button class="page-link" @click="changePage(pageInfo.page - 1)">
              이전
            </button>
          </li>

          <li
            v-for="p in pageInfo.totalPages"
            :key="p"
            class="page-item"
            :class="{ active: pageInfo.page === p - 1 }"
          >
            <button class="page-link" @click="changePage(p - 1)">
              {{ p }}
            </button>
          </li>

          <li
            class="page-item"
            :class="{ disabled: pageInfo.page === pageInfo.totalPages - 1 }"
          >
            <button class="page-link" @click="changePage(pageInfo.page + 1)">
              다음
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api/axios'

const router = useRouter()

const routes = ref([])
const loading = ref(false)
const error = ref(null)

const sort = ref('latest')
const pageInfo = ref({
  page: 0,
  size: 12,
  totalPages: 0,
})

const likeLoadingId = ref(null)

const fetchRoutes = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/api/routes/public', {
      params: {
        sort: sort.value,
        page: pageInfo.value.page,
        size: pageInfo.value.size,
      },
    })

    const data = res.data
    routes.value = (data.content || []).map((r) => ({
      ...r,
      // liked 필드는 백엔드에서 내려주면 그대로 사용, 아니면 기본 false
      liked: r.liked ?? false,
    }))
    pageInfo.value.totalPages = data.totalPages ?? 0
    pageInfo.value.page = data.number ?? 0
  } catch (e) {
    console.error(e)
    error.value = '공개 루트 목록을 불러오는 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

const changeSort = (newSort) => {
  if (sort.value === newSort) return
  sort.value = newSort
  pageInfo.value.page = 0
  fetchRoutes()
}

const changePage = (newPage) => {
  if (newPage < 0 || newPage >= pageInfo.value.totalPages) return
  pageInfo.value.page = newPage
  fetchRoutes()
}

const goToDetail = (id) => {
  router.push({ name: 'RouteDetail', params: { id } })
}

const toggleLike = async (route) => {
  if (!route) return
  likeLoadingId.value = route.id
  try {
    const res = await api.post(`/api/routes/${route.id}/like`)
    const data = res.data
    route.liked = data.liked
    route.likeCount = data.likeCount
  } catch (e) {
    console.error(e)
    // 401 등은 전역 interceptor에서 처리된다고 가정
    alert('좋아요 처리 중 오류가 발생했습니다.')
  } finally {
    likeLoadingId.value = null
  }
}

const formatDate = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ko-KR')
}

onMounted(() => {
  fetchRoutes()
})
</script>

<style scoped>
.container {
  max-width: 1400px;
  padding: 2rem 1.5rem;
}

h4 {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
}

.btn-group {
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.btn-group .btn {
  border-radius: 0;
  padding: 0.5rem 1.25rem;
  font-weight: 500;
}

.btn-group .btn:first-child {
  border-top-left-radius: var(--radius-md);
  border-bottom-left-radius: var(--radius-md);
}

.btn-group .btn:last-child {
  border-top-right-radius: var(--radius-md);
  border-bottom-right-radius: var(--radius-md);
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
  transform: translateY(-8px) scale(1.02);
  box-shadow: var(--shadow-hover);
  border-top: 4px solid var(--primary);
}

.card-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
}

.card-subtitle {
  font-size: 0.875rem;
  color: var(--gray-600);
  margin-bottom: 0.75rem;
}

.card-text {
  color: var(--gray-700);
  line-height: 1.6;
  flex: 1;
}

.text-truncate-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 1rem;
}

.btn-outline-danger {
  border: 2px solid var(--danger);
  color: var(--danger);
  background: transparent;
  transition: all 0.2s ease;
}

.btn-outline-danger:hover {
  background: var(--danger);
  color: white;
  transform: scale(1.1) translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-outline-secondary {
  border: 2px solid var(--gray-400);
  color: var(--gray-700);
  transition: all 0.2s ease;
}

.btn-outline-secondary:hover {
  background: var(--gradient-primary);
  color: white;
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.pagination {
  margin-top: 2rem;
}

.page-link {
  border: none;
  color: var(--gray-700);
  padding: 0.625rem 1rem;
  border-radius: var(--radius-md);
  margin: 0 0.25rem;
  transition: all 0.2s ease;
}

.page-link:hover {
  background: var(--primary);
  color: white;
}

.page-item.active .page-link {
  background: var(--primary);
  color: white;
}

.page-item.disabled .page-link {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
