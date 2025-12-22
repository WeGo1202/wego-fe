<template>
  <div class="wrap">
    <!-- 좌측 패널: 검색 + 루트 선택 -->
    <section class="panel">
      <div class="panel-header">
        <h5 class="mb-1">관광지 검색</h5>
        <p class="small mb-0 text-muted">검색 버튼을 눌러 결과를 확인하세요.</p>
      </div>

      <div class="panel-body">
        <!-- 🔹 추가할 루트 선택 -->
        <div class="mb-2">
          <label class="form-label small mb-1">추가할 루트 선택</label>
          <select v-model="selectedRouteId" class="form-select form-select-sm">
            <option :value="null">루트 선택 안 함 (플랜만 추가)</option>
            <option v-for="r in routes" :key="r.id" :value="r.id">
              {{ r.title }}
            </option>
          </select>
          <div class="small text-muted mt-1">
            루트를 선택하면 "플랜에 추가" 시 해당 루트에도 함께 포함됩니다.
          </div>
        </div>

        <!-- 검색 영역 -->
        <div class="d-flex gap-2 mb-2">
          <input
            v-model="keyword"
            type="text"
            class="form-control"
            placeholder="관광지 이름 또는 주소 입력"
          />
          <button class="btn btn-primary" @click="onSearch">검색</button>
          <button class="btn btn-outline-secondary" @click="onReset">초기화</button>
        </div>

        <!-- 상태 표시 -->
        <div v-if="loading" class="text-center py-3">불러오는 중...</div>
        <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

        <!-- 검색 결과 목록 -->
        <ul class="list-unstyled place-list" v-else>
          <li
            v-for="(p, idx) in results"
            :key="idx"
            class="place-item py-2 px-2 border-bottom"
          >
            <div
              class="d-flex justify-content-between align-items-center"
              @click="focusPlace(p)"
            >
              <div>
                <div class="fw-bold">{{ p.title }}</div>
                <div class="small text-muted">
                  {{ formatAddress(p) }}
                </div>
              </div>
              <button
                class="btn btn-sm btn-outline-primary"
                @click.stop="addToPlan(p)"
                :disabled="addingPlanId === getPlaceKey(p)"
              >
                {{ addingPlanId === getPlaceKey(p) ? '추가 중...' : '플랜에 추가' }}
              </button>
            </div>
          </li>

          <li
            v-if="searched && !results.length"
            class="text-muted small py-3 text-center"
          >
            검색 결과가 없습니다.
          </li>
        </ul>

        <!-- 플랜 추가 결과 메시지 -->
        <div v-if="planMessage" class="alert alert-success mt-2 small">
          {{ planMessage }}
        </div>
        <div v-if="planError" class="alert alert-danger mt-2 small">
          {{ planError }}
        </div>
      </div>
    </section>

    <!-- 가운데 패널: 내 루트 + 생성/삭제 -->
    <section class="panel route-panel">
      <div class="panel-header">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-1">내 루트</h5>
            <p class="small mb-0 text-muted">클릭하면 지도에 경로가 표시됩니다.</p>
          </div>
          <button class="btn btn-sm btn-outline-primary" @click="toggleCreateRouteForm">
            {{ showCreateRouteForm ? '취소' : '+ 새 루트' }}
          </button>
        </div>
      </div>
      <div class="panel-body">
        <!-- 🔹 새 루트 생성 폼 -->
        <div v-if="showCreateRouteForm" class="mb-3 border rounded p-2 bg-light">
          <div class="mb-2">
            <label class="form-label small mb-1">루트 이름</label>
            <input
              v-model="newRouteTitle"
              type="text"
              class="form-control form-control-sm"
              placeholder="예: 공주 당일치기 루트"
            />
          </div>
          <div class="mb-2">
            <label class="form-label small mb-1">설명</label>
            <textarea
              v-model="newRouteDescription"
              class="form-control form-control-sm"
              rows="2"
              placeholder="간단한 설명을 입력하세요."
            ></textarea>
          </div>
          <div class="mb-2">
            <label class="form-label small mb-1">여행 일수</label>
            <input
              v-model.number="newRouteDays"
              type="number"
              min="1"
              class="form-control form-control-sm"
              placeholder="1"
            />
          </div>

          <!-- ✅ 추가: 공개 여부 스위치 -->
          <div class="form-check form-switch mb-2">
            <input
              class="form-check-input"
              type="checkbox"
              id="routePublic"
              v-model="newRoutePublic"
            />
            <label class="form-check-label small" for="routePublic">
              이 루트를 <strong>공개</strong>하여 다른 사용자가 볼 수 있게 합니다.
            </label>
          </div>

          <div class="d-flex justify-content-end gap-2">
            <button
              class="btn btn-sm btn-secondary"
              @click="toggleCreateRouteForm"
              type="button"
            >
              닫기
            </button>
            <button
              class="btn btn-sm btn-primary"
              @click="createRoute"
              :disabled="creatingRoute"
              type="button"
            >
              {{ creatingRoute ? '생성 중...' : '생성' }}
            </button>
          </div>
          <div v-if="routeFormError" class="alert alert-danger mt-2 small">
            {{ routeFormError }}
          </div>
        </div>

        <!-- 루트 목록 -->
        <div v-if="routesLoading" class="text-center small py-2">
          루트 불러오는 중...
        </div>
        <div v-else-if="routesError" class="alert alert-danger small">
          {{ routesError }}
        </div>
        <div v-else>
          <div v-if="!routes.length" class="small text-muted">
            생성된 루트가 없습니다. 위의 [+ 새 루트] 버튼으로 만들어 보세요.
          </div>
          <ul v-else class="list-unstyled mb-0">
            <li
              v-for="r in routes"
              :key="r.id"
              class="route-item py-2 px-1 border-bottom d-flex justify-content-between align-items-center"
              :class="{ active: activeRoute && activeRoute.id === r.id }"
              @click="focusRoute(r)"
            >
              <div class="me-2">
                <div class="fw-semibold small">
                  {{ r.title }}
                  <span
                    v-if="r.isPublic"
                    class="badge bg-primary ms-1 tiny"
                  >
                    공개
                  </span>
                </div>
                <div class="text-muted tiny">{{ r.description }}</div>
              </div>
              <button
                class="btn btn-xs btn-outline-danger tiny"
                @click.stop="deleteRoute(r)"
                :disabled="deletingRouteId === r.id"
              >
                {{ deletingRouteId === r.id ? '삭제 중...' : '삭제' }}
              </button>
            </li>
          </ul>
        </div>

        <!-- 선택된 루트의 장소 요약 -->
        <div v-if="activeRoute" class="mt-2">
          <hr class="my-2" />

          <div v-if="routeSummary" class="tiny mb-2 text-muted">
            총 거리: <strong>{{ routeSummary.distanceKm }} km</strong>,
            예상 소요시간: <strong>약 {{ routeSummary.durationMin }}분</strong>
          </div>

          <div class="small fw-bold mb-1">선택한 루트의 장소</div>
          <ul class="list-unstyled small mb-0">
            <li
              v-for="rp in activeRoute.routePlans || []"
              :key="rp.id"
              class="tiny"
            >
              <span class="text-muted me-1">
                [{{ rp.dayIndex || 1 }}일차 {{ rp.orderIndex || 1 }}]
              </span>
              {{ rp.plan?.title || rp.plan?.location?.name }}
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 지도 영역 -->
    <section id="map" ref="mapContainer"></section>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { loadKakao } from '../utils/kakao'
import api from '../api/axios'

const route = useRoute()

const mapContainer = ref(null)
const map = ref(null)
const markers = ref([])

const routePolylines = ref([])
const routeSummary = ref(null)

// 화면 상태
const loading = ref(false)
const error = ref('')
const keyword = ref('')
const results = ref([])
const searched = ref(false)
const selectedType = ref('') // content_type_id 필터용

// 플랜 저장 관련
const planMessage = ref('')
const planError = ref('')
const addingPlanId = ref(null)

// 🔹 Route 관련 상태
const routes = ref([])
const routesLoading = ref(false)
const routesError = ref('')
const selectedRouteId = ref(null)
const activeRoute = ref(null)

// 🔹 새 Route 생성 관련 상태
const showCreateRouteForm = ref(false)
const newRouteTitle = ref('')
const newRouteDescription = ref('')
const newRouteDays = ref(1)
const creatingRoute = ref(false)
const routeFormError = ref('')
const deletingRouteId = ref(null)

// ✅ 추가: 공개 여부 상태
const newRoutePublic = ref(true)

// 🔹 주소 포맷터 (DB 필드 기준)
const formatAddress = (p) => {
  return [p.sido, p.gugun, p.addr1, p.addr2].filter(Boolean).join(' ')
}

// Kakao 마커 제어
const clearMarkers = () => {
  markers.value.forEach((m) => m.setMap(null))
  markers.value = []
}

const clearRoutePolylines = () => {
  routePolylines.value.forEach((pl) => pl.setMap(null))
  routePolylines.value = []
  routeSummary.value = null
}

const drawMarkers = (list) => {
  const kakao = window.kakao
  clearMarkers()

  list.forEach((p) => {
    const lat = p.latitude
    const lng = p.longitude
    if (lat == null || lng == null) return

    const pos = new kakao.maps.LatLng(lat, lng)
    const marker = new kakao.maps.Marker({ position: pos })
    marker.setMap(map.value)

    const iw = new kakao.maps.InfoWindow({
      content: `<div style="padding:5px;font-size:12px;">${p.title}</div>`,
    })

    kakao.maps.event.addListener(marker, 'click', () => {
      iw.open(map.value, marker)
    })

    markers.value.push(marker)
  })
}

const drawRouteLine = async (places) => {
  if (!map.value) return
  if (!places || places.length < 2) {
    clearRoutePolylines()
    return
  }

  try {
    const kakao = window.kakao

    const points = places.map((p) => ({
      lat: p.latitude,
      lng: p.longitude,
    }))

    const res = await api.post('/api/routing', { points })
    const data = res.data

    clearRoutePolylines()

    const path = data.polyline.map(
      (pt) => new kakao.maps.LatLng(pt.lat, pt.lng),
    )

    const polyline = new kakao.maps.Polyline({
      map: map.value,
      path,
      strokeWeight: 5,
      strokeOpacity: 0.9,
    })

    routePolylines.value.push(polyline)

    const bounds = new kakao.maps.LatLngBounds()
    path.forEach((p) => bounds.extend(p))
    map.value.setBounds(bounds)

    routeSummary.value = {
      distanceKm: (data.totalDistanceMeters / 1000).toFixed(2),
      durationMin: Math.round(data.totalDurationSeconds / 60),
    }
  } catch (e) {
    console.error('[MapView] 길찾기 경로 표시 에러', e)
    clearRoutePolylines()
  }
}

const initMap = () => {
  const kakao = window.kakao
  const center = new kakao.maps.LatLng(37.5665, 126.978)
  const options = {
    center,
    level: 7,
  }
  map.value = new kakao.maps.Map(mapContainer.value, options)
}

// 🔍 서버 쿼리 기반 검색
const runSearch = async () => {
  searched.value = true
  loading.value = true
  error.value = ''
  results.value = []
  clearMarkers()

  try {
    const params = {
      q: keyword.value.trim() || null,
      type: selectedType.value || null,
    }

    const res = await api.get('/api/map/attractions/search', { params })
    results.value = res.data || []

    drawMarkers(results.value)

    if (results.value.length > 0) {
      const kakao = window.kakao
      const first = results.value[0]
      const pos = new kakao.maps.LatLng(first.latitude, first.longitude)
      map.value.panTo(pos)
    }
  } catch (e) {
    console.error('[MapView] 검색 에러', e)
    error.value = '검색 중 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}

const onSearch = () => {
  const q = keyword.value.trim()

  if (q && q.length < 2 && !selectedType.value) {
    error.value = '검색어는 2글자 이상 입력해 주세요.'
    results.value = []
    searched.value = false
    clearMarkers()
    return
  }

  if (!q && !selectedType.value) {
    results.value = []
    searched.value = false
    clearMarkers()
    return
  }

  // 조건 만족하면 실제 검색 실행
  runSearch()
}

const onReset = () => {
  keyword.value = ''
  selectedType.value = ''
  results.value = []
  searched.value = false
  clearMarkers()
}

const focusPlace = (p) => {
  const kakao = window.kakao
  if (!map.value) return
  const lat = p.latitude
  const lng = p.longitude
  if (lat == null || lng == null) return
  const pos = new kakao.maps.LatLng(lat, lng)
  map.value.panTo(pos)
}

const getPlaceKey = (p) => p.id ?? p.contentId

// 🔹 내 Route 목록 로드
const loadRoutes = async () => {
  routesLoading.value = true
  routesError.value = ''
  try {
    const res = await api.get('/api/routes/me')
    routes.value = res.data

    if (!selectedRouteId.value && routes.value.length > 0) {
      selectedRouteId.value = routes.value[0].id
    }

    if (activeRoute.value) {
      const stillExists = routes.value.find(
        (r) => r.id === activeRoute.value.id,
      )
      if (!stillExists) {
        activeRoute.value = null
      } else {
        activeRoute.value = stillExists
      }
    }
  } catch (e) {
    console.error('[MapView] /api/routes/me 에러', e)
    routesError.value = '루트를 불러오는 중 오류가 발생했습니다.'
  } finally {
    routesLoading.value = false
  }
}

// 🔹 Route 클릭 시 해당 Route의 Plan들을 지도에 표시 + 경로 라인
const focusRoute = async (routeData) => {
  activeRoute.value = routeData

  const places = []
  if (routeData.routePlans && routeData.routePlans.length) {
    routeData.routePlans.forEach((rp) => {
      const plan = rp.plan
      const loc = plan?.location
      if (!loc) return
      if (loc.latitude == null || loc.longitude == null) return

      places.push({
        name: plan.title || loc.name,
        address: loc.detailAddress,
        latitude: loc.latitude,
        longitude: loc.longitude,
      })
    })
  }

  if (places.length > 0) {
    drawMarkers(places)
    const kakao = window.kakao
    const first = places[0]
    const pos = new kakao.maps.LatLng(first.latitude, first.longitude)
    map.value.panTo(pos)

    await drawRouteLine(places)
  } else {
    clearMarkers()
    clearRoutePolylines()
  }
}

// 🔹 Plan에 추가 (선택된 Route 있으면 Route에도 포함)
const addToPlan = async (place) => {
  planMessage.value = ''
  planError.value = ''
  addingPlanId.value = getPlaceKey(place)

  try {
    const name = place.title
    const address = formatAddress(place)
    const lat = place.latitude
    const lng = place.longitude

    const payload = {
      attractionId : place.id,
      title: name,
      description: address,
      thumbnail: place.imageUrl ?? null,
      period: 1,
      isPublic: true,
      name,
      sido: place.sido ?? '',
      gugun: place.gugun ?? '',
      town: '', // 필요하면 DB에 맞게 수정
      latitude: lat,
      longitude: lng,
      detailAddress: address,
    }

    if (!selectedRouteId.value) {
      await api.post('/api/plans', payload)
      planMessage.value = `"${name}" 플랜에 추가되었습니다.`
    } else {
      await api.post(`/api/routes/${selectedRouteId.value}/plans`, payload)
      planMessage.value = `"${name}" 선택한 루트에 추가되었습니다.`
      await loadRoutes()
    }
  } catch (e) {
    console.error('[MapView] 플랜/루트 추가 에러', e)
    planError.value = '플랜 또는 루트에 추가하는 동안 오류가 발생했습니다.'
  } finally {
    addingPlanId.value = null
  }
}

// 🔹 새 Route 생성 폼 토글
const toggleCreateRouteForm = () => {
  showCreateRouteForm.value = !showCreateRouteForm.value
  routeFormError.value = ''
}

// 🔹 Route 생성
const createRoute = async () => {
  routeFormError.value = ''

  if (!newRouteTitle.value.trim()) {
    routeFormError.value = '루트 이름을 입력해 주세요.'
    return
  }

  creatingRoute.value = true
  try {
    const payload = {
      title: newRouteTitle.value.trim(),
      description: newRouteDescription.value.trim(),
      totalDays: newRouteDays.value || 1,
      // ✅ 추가: 공개 여부 전달
      isPublic: newRoutePublic.value,
    }

    const res = await api.post('/api/routes', payload)

    routes.value.push(res.data)
    selectedRouteId.value = res.data.id
    activeRoute.value = res.data

    // 폼 초기화
    newRouteTitle.value = ''
    newRouteDescription.value = ''
    newRouteDays.value = 1
    newRoutePublic.value = true // 기본값 다시 공개로
    showCreateRouteForm.value = false
  } catch (e) {
    console.error('[MapView] Route 생성 에러', e)
    // 백엔드에서 에러 메시지를 내려주면 표시
    if (e.response?.data?.message) {
      routeFormError.value = e.response.data.message
    } else {
      routeFormError.value = '루트를 생성하는 동안 오류가 발생했습니다.'
    }
  } finally {
    creatingRoute.value = false
  }
}

// 🔹 Route 삭제
const deleteRoute = async (routeData) => {
  if (!confirm(`"${routeData.title}" 루트를 삭제하시겠습니까?`)) return

  deletingRouteId.value = routeData.id
  try {
    await api.delete(`/api/routes/${routeData.id}`)

    routes.value = routes.value.filter((r) => r.id !== routeData.id)

    if (selectedRouteId.value === routeData.id) {
      selectedRouteId.value = routes.value.length ? routes.value[0].id : null
    }
    if (activeRoute.value && activeRoute.value.id === routeData.id) {
      activeRoute.value = null
      clearMarkers()
      clearRoutePolylines()
    }
  } catch (e) {
    console.error('[MapView] Route 삭제 에러', e)
    alert('루트를 삭제하는 동안 오류가 발생했습니다.')
  } finally {
    deletingRouteId.value = null
  }
}

// /map?q=...&type=... 쿼리 적용 → 바로 서버 검색 호출
const applyRouteQuery = async () => {
  const qParam = route.query.q ? String(route.query.q) : ''
  const typeParam = route.query.type ? String(route.query.type) : ''

  if (!qParam && !typeParam) return

  keyword.value = qParam
  selectedType.value = typeParam

  await runSearch()
}

onMounted(async () => {
  try {
    await loadKakao()
    initMap()
    await loadRoutes()
    await applyRouteQuery()
  } catch (e) {
    console.error('[MapView] 초기화 에러', e)
    error.value = '지도 또는 관광지 정보를 불러오지 못했습니다.'
  }
})

watch(
  () => route.query,
  () => {
    applyRouteQuery()
  },
)
</script>

<style scoped>
.wrap {
  display: grid;
  grid-template-columns: 360px 300px 1fr;
  gap: 1.5rem;
  height: calc(100vh - 80px);
  padding: 1.5rem;
  background: var(--gray-50);
}

#map {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-xl);
  background: white;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.panel {
  background: white;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 2px solid var(--gray-200);
  transition: all var(--transition-base);
}

.panel:hover {
  border-color: var(--primary-light);
  box-shadow: var(--shadow-hover);
  transform: translateY(-2px);
}

.panel-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 2px solid var(--purple-200);
  background: var(--gradient-subtle);
  transition: all var(--transition-base);
}

.panel:hover .panel-header {
  background: var(--gradient-primary);
  color: white;
}

.panel-header h5 {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.25rem;
}

.panel-header p {
  font-size: 0.8125rem;
  color: var(--gray-600);
  margin-bottom: 0;
}

.panel-body {
  padding: 1rem 1.5rem;
  overflow-y: auto;
  flex: 1;
}

.place-list {
  margin: 0;
  padding: 0;
}

.place-item {
  cursor: pointer;
  padding: 1rem;
  border-bottom: 1px solid var(--gray-100);
  transition: all 0.2s ease;
  border-radius: var(--radius-md);
  margin-bottom: 0.5rem;
}

.place-item:hover {
  background: var(--gradient-subtle);
  transform: translateX(8px) scale(1.02);
  box-shadow: var(--shadow-md);
  border-left: 4px solid var(--primary);
}

.place-item:last-child {
  border-bottom: none;
}

.route-panel {
  background: linear-gradient(135deg, #fef3ff 0%, #ffffff 100%);
}

.route-item {
  cursor: pointer;
  padding: 1rem;
  border-bottom: 1px solid var(--gray-100);
  transition: all 0.2s ease;
  border-radius: var(--radius-md);
  margin-bottom: 0.5rem;
}

.route-item:hover {
  background: var(--purple-50);
  transform: translateX(8px) scale(1.02);
  box-shadow: var(--shadow-md);
  border-left: 4px solid var(--primary-light);
}

.route-item.active {
  background: var(--gradient-primary);
  color: white;
  border-left: 4px solid var(--white);
  box-shadow: var(--shadow-md);
  transform: translateX(4px);
}

.form-select,
.form-control {
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  padding: 0.625rem 0.875rem;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
}

.form-select:focus,
.form-control:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  border-radius: var(--radius-md);
}

.small {
  font-size: 0.8125rem;
}

.tiny {
  font-size: 0.75rem;
}

.btn-xs {
  padding: 0.25rem 0.625rem;
  font-size: 0.75rem;
  border-radius: var(--radius-sm);
}

.badge {
  font-size: 0.6875rem;
  padding: 0.25rem 0.5rem;
}

@media (max-width: 1400px) {
  .wrap {
    grid-template-columns: 320px 280px 1fr;
  }
}

@media (max-width: 1200px) {
  .wrap {
    grid-template-columns: 300px 1fr;
    grid-template-rows: auto 1fr;
  }
  
  .route-panel {
    grid-column: 1;
    grid-row: 2;
  }
  
  #map {
    grid-column: 2;
    grid-row: 1 / 3;
  }
}

@media (max-width: 768px) {
  .wrap {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto 1fr;
    gap: 1rem;
    padding: 1rem;
  }
  
  .panel {
    max-height: 300px;
  }
  
  #map {
    grid-column: 1;
    grid-row: 3;
    min-height: 400px;
  }
}
</style>
