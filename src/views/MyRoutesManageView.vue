<template>
  <div class="container py-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h4 class="mb-1">내 루트 관리</h4>
        <p class="text-muted small mb-0">
          내가 만든 루트를 수정하거나 삭제하고, 공개 여부를 변경할 수 있습니다.
        </p>
      </div>
    </div>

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
        아직 생성한 루트가 없습니다.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-sm align-middle">
          <thead class="table-light">
            <tr>
              <th>제목</th>
              <th>설명</th>
              <th>일수</th>
              <th>공개</th>
              <th>좋아요</th>
              <th>생성일</th>
              <th class="text-end">관리</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in routes" :key="r.id">
              <td>{{ r.title }}</td>
              <td class="small text-truncate" style="max-width: 240px;">
                {{ r.description }}
              </td>
              <td>{{ r.totalDays || 1 }}</td>
              <td>
                <span
                  class="badge"
                  :class="r.isPublic ? 'bg-success' : 'bg-secondary'"
                >
                  {{ r.isPublic ? '공개' : '비공개' }}
                </span>
              </td>
              <td>{{ r.likeCount }}</td>
              <td class="small text-muted">
                {{ formatDate(r.createdAt) }}
              </td>
              <td class="text-end">
                <div class="btn-group btn-group-sm">
                  <button
                    class="btn btn-outline-secondary"
                    @click="openEdit(r)"
                  >
                    수정
                  </button>
                  <button
                    class="btn btn-outline-warning"
                    @click="toggleVisibility(r)"
                  >
                    {{ r.isPublic ? '비공개' : '공개' }}
                  </button>
                  <button
                    class="btn btn-outline-danger"
                    @click="removeRoute(r)"
                  >
                    삭제
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 수정 모달(간단 구현: 오버레이 카드) -->
    <div
      v-if="editing"
      class="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex justify-content-center align-items-center"
      style="z-index: 1050;"
    >
      <div class="card shadow" style="max-width: 520px; width: 100%;">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="mb-0">루트 수정</h5>
            <button
              type="button"
              class="btn-close"
              aria-label="Close"
              @click="closeEdit"
            ></button>
          </div>

          <form @submit.prevent="submitEdit">
            <div class="mb-2">
              <label class="form-label small">제목</label>
              <input
                type="text"
                v-model="editForm.title"
                class="form-control form-control-sm"
                required
              />
            </div>
            <div class="mb-2">
              <label class="form-label small">설명</label>
              <textarea
                v-model="editForm.description"
                class="form-control form-control-sm"
                rows="3"
              ></textarea>
            </div>
            <div class="mb-2">
              <label class="form-label small">여행 일수</label>
              <input
                type="number"
                min="1"
                v-model.number="editForm.totalDays"
                class="form-control form-control-sm"
                required
              />
            </div>
            <div class="form-check form-switch mb-3">
              <input
                class="form-check-input"
                type="checkbox"
                id="editIsPublic"
                v-model="editForm.isPublic"
              />
              <label class="form-check-label small" for="editIsPublic">
                이 루트를 <strong>공개</strong>합니다.
              </label>
            </div>

            <div class="d-flex justify-content-end gap-2">
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary"
                @click="closeEdit"
              >
                취소
              </button>
              <button
                type="submit"
                class="btn btn-sm btn-primary"
                :disabled="editSubmitting"
              >
                {{ editSubmitting ? '저장 중...' : '저장' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/api/axios'

const routes = ref([])
const loading = ref(false)
const error = ref(null)

const editing = ref(false)
const editTargetId = ref(null)
const editForm = ref({
  title: '',
  description: '',
  totalDays: 1,
  isPublic: true,
})
const editSubmitting = ref(false)

const fetchMyRoutes = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await api.get('/api/routes/me')
    routes.value = res.data || []
  } catch (e) {
    console.error(e)
    error.value = '내 루트 목록을 불러오는 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

const openEdit = (route) => {
  editTargetId.value = route.id
  editForm.value = {
    title: route.title,
    description: route.description,
    totalDays: route.totalDays || 1,
    isPublic: route.isPublic,
  }
  editing.value = true
}

const closeEdit = () => {
  editing.value = false
  editTargetId.value = null
}

const submitEdit = async () => {
  if (!editTargetId.value) return
  editSubmitting.value = true
  try {
    const payload = {
      title: editForm.value.title.trim(),
      description: editForm.value.description?.trim() || '',
      totalDays: editForm.value.totalDays || 1,
      isPublic: editForm.value.isPublic,
    }
    const res = await api.put(`/api/routes/${editTargetId.value}`, payload)
    const updated = res.data
    // 로컬 목록에서도 반영
    const idx = routes.value.findIndex((r) => r.id === updated.id)
    if (idx !== -1) {
      routes.value[idx] = {
        ...routes.value[idx],
        ...updated,
      }
    }
    closeEdit()
  } catch (e) {
    console.error(e)
    alert('루트 수정 중 오류가 발생했습니다.')
  } finally {
    editSubmitting.value = false
  }
}

const toggleVisibility = async (route) => {
  if (!route) return
  if (!confirm(`'${route.title}' 루트를 ${route.isPublic ? '비공개' : '공개'}로 변경하시겠습니까?`)) {
    return
  }
  try {
    const res = await api.patch(`/api/routes/${route.id}/visibility`, {
      isPublic: !route.isPublic,
    })
    const updated = res.data
    route.isPublic = updated.isPublic
  } catch (e) {
    console.error(e)
    alert('공개 여부 변경 중 오류가 발생했습니다.')
  }
}

const removeRoute = async (route) => {
  if (!route) return
  if (!confirm(`'${route.title}' 루트를 삭제하시겠습니까? (되돌릴 수 없습니다)`)) {
    return
  }
  try {
    await api.delete(`/api/routes/${route.id}`)
    routes.value = routes.value.filter((r) => r.id !== route.id)
  } catch (e) {
    console.error(e)
    alert('루트 삭제 중 오류가 발생했습니다.')
  }
}

const formatDate = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleString('ko-KR')
}

onMounted(() => {
  fetchMyRoutes()
})
</script>
