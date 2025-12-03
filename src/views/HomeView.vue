<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="container">
        <h1 class="display-4 fw-bold mb-3">나만의 여행계획!!!</h1>
        <div style="width: 60px; height: 4px; background: #ffc107; margin: 0 auto 20px"></div>
        <p class="lead">여행 경로, 추천, 공공화장실, 메뉴추천은 나만의 맞춤 계획을 세우세요!!!</p>
        <div class="mt-4">
          <!-- 경로탐색 시작 -->
          <RouterLink class="btn btn-warning btn-lg me-2" to="/path"> 경로탐색 시작 </RouterLink>
          <!-- 관광/숙박 지도: Vue의 /map 으로 이동 -->
          <RouterLink class="btn btn-outline-light btn-lg" to="/map"> 관광/숙박 지도 </RouterLink>
        </div>
      </div>
    </section>

    <main class="container">
      <!-- 추천 여행 코스 섹션 -->
      <section class="py-5">
        <div class="text-center mb-5">
          <h2 class="section-title">추천 여행 코스</h2>
          <p class="text-muted">인기 있는 여행 코스를 확인해 보세요.</p>
        </div>

        <div class="row g-4">
          <div class="col-md-4">
            <div class="card course-card">
              <img
                src="https://picsum.photos/seed/course1/800/500"
                class="card-img-top"
                alt="course1"
              />
              <div class="card-body">
                <h5 class="card-title fw-bold">서울 도심 속 힐링</h5>
                <p class="card-text text-muted">북촌 한옥마을 · 인사동 · 청계천</p>
                <RouterLink to="/path" class="btn btn-primary"> 이 코스로 탐색 </RouterLink>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card course-card">
              <img
                src="https://picsum.photos/seed/course2/800/500"
                class="card-img-top"
                alt="course2"
              />
              <div class="card-body">
                <h5 class="card-title fw-bold">부산 바다 ONE DAY</h5>
                <p class="card-text text-muted">해운대 · 광안리 · 용두산 공원</p>
                <RouterLink to="/path" class="btn btn-primary"> 이 코스로 탐색 </RouterLink>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card course-card">
              <img
                src="https://picsum.photos/seed/course3/800/500"
                class="card-img-top"
                alt="course3"
              />
              <div class="card-body">
                <h5 class="card-title fw-bold">제주 감성 드라이브</h5>
                <p class="card-text text-muted">애월 · 협재 · 용머리해안</p>
                <RouterLink to="/path" class="btn btn-primary"> 이 코스로 탐색 </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 빠른 검색 섹션 -->
      <section class="pb-5">
        <div class="row g-4 align-items-center">
          <div class="col-lg-6">
            <div class="quick-search">
              <h5 class="fw-bold mb-3">빠른 검색</h5>
              <!-- ✅ Vue 방식으로 검색 처리 -->
              <form class="row g-2" @submit.prevent="onQuickSearch">
                <div class="col-12">
                  <input type="text" class="form-control" placeholder="장소명, 주소…" v-model="q" />
                </div>
                <div class="col-sm-6">
                  <select class="form-select" v-model="type">
                    <option value="">전체</option>
                    <option value="tour">관광</option>
                    <option value="lodge">숙박</option>
                    <option value="food">음식</option>
                  </select>
                </div>
                <div class="col-sm-6">
                  <button class="btn btn-primary w-100" type="submit">검색</button>
                </div>
              </form>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="row g-3">
              <div class="col-6">
                <div class="p-3 bg-white rounded-3 border text-center">
                  <div class="feature-icon mb-2">🗺️</div>
                  <div class="fw-semibold">지도 기반 탐색</div>
                  <div class="text-muted small">관광/숙박/음식 정보를 한눈에</div>
                </div>
              </div>
              <div class="col-6">
                <div class="p-3 bg-white rounded-3 border text-center">
                  <div class="feature-icon mb-2">🧭</div>
                  <div class="fw-semibold">경로 최적화</div>
                  <div class="text-muted small">선택만 하면 자동으로 코스 생성</div>
                </div>
              </div>
              <div class="col-6">
                <div class="p-3 bg-white rounded-3 border text-center">
                  <div class="feature-icon mb-2">🚻</div>
                  <div class="fw-semibold">공공화장실</div>
                  <div class="text-muted small">주변 편의시설 위치 제공</div>
                </div>
              </div>
              <div class="col-6">
                <div class="p-3 bg-white rounded-3 border text-center">
                  <div class="feature-icon mb-2">🍜</div>
                  <div class="fw-semibold">메뉴 추천</div>
                  <div class="text-muted small">취향 기반 맛집·메뉴 제안</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

const router = useRouter()

// 빠른 검색 폼 데이터
const q = ref('')
const type = ref('')

// 빠른 검색 시 /map 으로 라우터 이동 + 쿼리 전달 (원하면 poi 로 바꿔도 됨)
const onQuickSearch = () => {
  router.push({
    path: '/map', // 또는 '/poi' 등 네가 정한 라우트
    query: {
      q: q.value || undefined,
      type: type.value || undefined,
    },
  })
}
</script>

<style scoped>
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 80px 0;
  text-align: center;
}
.quick-search {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
  padding: 16px;
}
.course-card {
  border: 0;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}
.feature-icon {
  font-size: 28px;
}
.section-title {
  font-weight: bold;
}
</style>
