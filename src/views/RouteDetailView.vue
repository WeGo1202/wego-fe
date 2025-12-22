<template>
  <div class="container py-4" v-if="route">
    <!-- 상단 헤더 -->
    <div class="d-flex justify-content-between align-items-start mb-3">
      <div>
        <h3 class="mb-1">{{ route.title }}</h3>
        <p class="mb-1 text-muted small">
          {{ route.ownerName }}
          <span v-if="route.ownerNickname">(@{{ route.ownerNickname }})</span>
          · {{ formatDate(route.createdAt) }}
        </p>
        <p class="mb-0 small text-muted">
          여행일수: <strong>{{ route.totalDays || 1 }}</strong>일
        </p>
      </div>

      <!-- 좋아요 -->
      <div class="text-end">
        <button
          type="button"
          class="btn btn-sm btn-outline-danger d-flex align-items-center mb-2 ms-auto"
          @click="toggleLike"
          :disabled="likeLoading || route.isGuest"
        >
          <span class="me-1">
            <span v-if="route.liked">♥</span>
            <span v-else>♡</span>
          </span>
          <span>{{ route.likeCount }}</span>
        </button>
        <div class="badge bg-success" v-if="route.isPublic">공개 루트</div>
        <div class="badge bg-secondary" v-else>비공개</div>
      </div>
    </div>

    <!-- 설명 -->
    <div class="card mb-3">
      <div class="card-body">
        <h6 class="card-title mb-2">코스 설명</h6>
        <p class="card-text mb-0">
          {{ route.description || '설명이 없습니다.' }}
        </p>
      </div>
    </div>

    <!-- 일자별 여행지 목록 -->
    <div class="row">
      <div class="col-12 col-lg-8 mb-3">
        <div class="card h-100">
          <div class="card-body">
            <h6 class="card-title mb-3">여행 일정</h6>

            <div v-if="days.length === 0" class="text-muted small">
              이 루트에는 아직 연결된 여행지가 없습니다.
            </div>

            <div
              v-for="day in days"
              :key="day.dayIndex"
              class="mb-3"
            >
              <h6 class="mb-2">
                Day {{ day.dayIndex }}
              </h6>
              <ul class="list-group list-group-flush">
                <li
                  v-for="plan in day.plans"
                  :key="plan.orderIndex"
                  class="list-group-item d-flex justify-content-between align-items-start"
                >
                  <div>
                    <div
                      class="fw-semibold link-primary"
                      role="button"
                      @click="goToAttraction(plan.attractionId)"
                    >
                      {{ plan.title }}
                    </div>
                    <div class="small text-muted">
                      {{ plan.address }}
                    </div>
                  </div>
                  <span class="badge bg-light text-muted border">
                    순서 {{ plan.orderIndex }}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- 댓글 영역 -->
      <div class="col-12 col-lg-4 mb-3">
        <div class="card h-100">
          <div class="card-body d-flex flex-column">
            <h6 class="card-title mb-3">댓글</h6>

            <!-- 댓글 목록 -->
            <div class="flex-grow-1 mb-3 pe-1" style="max-height: 320px; overflow-y: auto;">
              <div v-if="commentsLoading" class="text-center py-3">
                <div class="spinner-border spinner-border-sm" role="status">
                  <span class="visually-hidden">로딩 중...</span>
                </div>
              </div>
              <div v-else-if="comments.length === 0" class="text-muted small">
                아직 댓글이 없습니다. 첫 댓글을 남겨보세요!
              </div>
              <div v-else class="list-group list-group-flush">
                <div
                  v-for="c in comments"
                  :key="c.id"
                  class="list-group-item px-0 py-2"
                >
                  <div class="small fw-semibold">
                    {{ c.authorName }}
                    <span v-if="c.authorNickname" class="text-muted">
                      (@{{ c.authorNickname }})
                    </span>
                  </div>
                  <div class="small text-muted mb-1">
                    {{ formatDate(c.createdAt) }}
                  </div>
                  <div class="small">
                    {{ c.content }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 댓글 작성 -->
            <form v-if="!route.isGuest" @submit.prevent="submitComment">
              <div class="mb-2">
                <textarea
                  v-model="newComment"
                  class="form-control form-control-sm"
                  rows="2"
                  placeholder="댓글을 입력하세요 (엔터로 등록)"
                ></textarea>
              </div>
              <div class="d-flex justify-content-end">
                <button
                  type="submit"
                  class="btn btn-sm btn-primary"
                  :disabled="commentSubmitting || !newComment.trim()"
                >
                  {{ commentSubmitting ? '등록 중...' : '댓글 등록' }}
                </button>
              </div>
            </form>

            <p class="small text-muted mt-2 mb-0">
              로그인한 사용자만 댓글을 작성할 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </div>

  </div>

  <!-- 로딩 / 에러 -->
  <div v-else class="container py-5 text-center">
    <div v-if="routeLoading">
      <div class="spinner-border" role="status">
        <span class="visually-hidden">로딩 중...</span>
      </div>
    </div>
    <div v-else class="alert alert-danger">
      {{ error || '루트 정보를 불러오지 못했습니다.' }}
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1200px;
  padding: 2rem 1.5rem;
}

h3 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
}

.card {
  border: none;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow);
  margin-bottom: 1.5rem;
}

.card-body {
  padding: 1.5rem;
}

.card-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 1rem;
}

.card-text {
  color: var(--gray-700);
  line-height: 1.8;
}

.badge {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: var(--radius-full);
}

.list-group-item {
  border: none;
  border-bottom: 1px solid var(--gray-100);
  padding: 1rem;
  transition: all 0.2s ease;
}

.list-group-item:hover {
  background: var(--gradient-subtle);
  transform: translateX(8px);
  border-left: 4px solid var(--primary);
  padding-left: calc(1rem - 4px);
}

.link-primary {
  color: var(--primary);
  cursor: pointer;
  transition: color 0.2s ease;
}

.link-primary:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

.btn-outline-danger {
  border: 2px solid var(--danger);
  color: var(--danger);
  transition: all 0.2s ease;
}

.btn-outline-danger:hover {
  background: var(--danger);
  color: white;
}

.form-control {
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  padding: 0.75rem;
  transition: all 0.2s ease;
}

.form-control:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.btn-sm {
  padding: 0.5rem 1rem;
  border-radius: var(--radius-md);
  font-weight: 500;
}
</style>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api/axios'

const route = ref(null)
const days = ref([])
const routeLoading = ref(false)
const error = ref(null)

const comments = ref([])
const commentsLoading = ref(false)
const newComment = ref('')
const commentSubmitting = ref(false)

const likeLoading = ref(false)

const vueRoute = useRoute()
const router = useRouter()
const routeId = Number(vueRoute.params.id)

const fetchRouteDetail = async () => {
  routeLoading.value = true
  error.value = null
  try {
    // 공개 루트 상세용 엔드포인트라고 가정
    const res = await api.get(`/api/routes/public/${routeId}`)
    const data = res.data
    route.value = {
      ...data,
      liked: data.liked ?? false,
    }
    days.value = data.days || []
  } catch (e) {
    console.error(e)
    error.value = '루트 상세 정보를 불러오는 중 오류가 발생했습니다.'
  } finally {
    routeLoading.value = false
  }
}

const fetchComments = async () => {
  commentsLoading.value = true
  try {
    const res = await api.get(`/api/routes/public/${routeId}/comments`)
    comments.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    commentsLoading.value = false
  }
}

const toggleLike = async () => {
  if (!route.value) return
  likeLoading.value = true
  try {
    const res = await api.post(`/api/routes/${routeId}/like`)
    const data = res.data
    route.value.liked = data.liked
    route.value.likeCount = data.likeCount
  } catch (e) {
    console.error(e)
    alert('좋아요 처리 중 오류가 발생했습니다.')
  } finally {
    likeLoading.value = false
  }
}

const submitComment = async () => {
  if (!newComment.value.trim()) return
  commentSubmitting.value = true
  try {
    const res = await api.post(`/api/routes/public/${routeId}/comments`, {
      content: newComment.value.trim(),
    })
    // 바로 목록에 추가
    comments.value.unshift(res.data)
    newComment.value = ''
  } catch (e) {
    console.error(e)
    alert('댓글 등록 중 오류가 발생했습니다.')
  } finally {
    commentSubmitting.value = false
  }
}

const goToAttraction = (attractionId) => {
  if (!attractionId) return
  router.push({ name: 'AttractionDetail', params: { id: attractionId } })
}

const formatDate = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ko-KR')
}

onMounted(async () => {
  await fetchRouteDetail()
  await fetchComments()
})
</script>
