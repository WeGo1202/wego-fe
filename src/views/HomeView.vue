<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="container">
        <h1 class="display-4 fw-bold mb-3"><strong>여기 가봐</strong></h1>
        <div style="width: 60px; height: 4px; background: #ffc107; margin: 0 auto 20px"></div>
        <p class="lead">여행 경로, 공공화장실, 메뉴추천 등을 통해 내 맞춤 계획 세우기 👍🏻</p>
        <div class="mt-4">
          <!-- 경로탐색 시작 -->
          <RouterLink class="btn btn-warning btn-lg me-2" to="/ai"> 경로추천 받기 </RouterLink>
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
                alt="서울 도심 속 힐링"
                loading="lazy"
                @error="$event.target.style.display='none'"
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
                alt="부산 바다 ONE DAY"
                loading="lazy"
                @error="$event.target.style.display='none'"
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
                alt="제주 감성 드라이브"
                loading="lazy"
                @error="$event.target.style.display='none'"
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
                <div class="feature-box">
                  <div class="feature-icon">🗺️</div>
                  <div class="fw-semibold">지도 기반 탐색</div>
                  <div class="text-muted small">관광/숙박/음식 정보를 한눈에</div>
                </div>
              </div>
              <div class="col-6">
                <div class="feature-box">
                  <div class="feature-icon">🧭</div>
                  <div class="fw-semibold">경로 최적화</div>
                  <div class="text-muted small">선택만 하면 자동으로 코스 생성</div>
                </div>
              </div>
              <div class="col-6">
                <div class="feature-box">
                  <div class="feature-icon">🚻</div>
                  <div class="fw-semibold">공공화장실</div>
                  <div class="text-muted small">주변 편의시설 위치 제공</div>
                </div>
              </div>
              <div class="col-6">
                <div class="feature-box">
                  <div class="feature-icon">🍜</div>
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
  background: var(--gradient-primary);
  color: white;
  padding: 100px 0 80px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
  opacity: 0.3;
}

.hero-section .container {
  position: relative;
  z-index: 1;
}

.hero-section h1 {
  font-size: 3rem;
  font-weight: 900 !important;
  margin-bottom: 1.5rem;
  text-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  letter-spacing: 0.05em;
}

.hero-section h1 strong {
  font-weight: 900 !important;
  display: inline-block;
  background: linear-gradient(135deg, #ffffff 0%, #f3e8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 2px 8px rgba(255, 255, 255, 0.3);
}

.hero-section .lead {
  font-size: 1.25rem;
  opacity: 0.95;
  margin-bottom: 2rem;
  line-height: 1.8;
}

.hero-section .btn {
  padding: 0.875rem 2rem;
  font-size: 1.125rem;
  font-weight: 600;
  border-radius: var(--radius-full);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

main {
  background: var(--white);
  padding: 4rem 0;
}

.section-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: var(--gray-900);
}

.course-card {
  border: none;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
  background: white;
}

.course-card:hover {
  transform: translateY(-12px) scale(1.03);
  box-shadow: var(--shadow-hover);
  border: 2px solid var(--primary-light);
}

.course-card .card-img-top {
  width: 100%;
  height: 220px;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: transform 0.3s ease;
  background: var(--purple-50);
}

.course-card:hover .card-img-top {
  transform: scale(1.1);
}

.course-card .card-img-top[src=""],
.course-card .card-img-top:not([src]) {
  background: linear-gradient(135deg, var(--purple-100) 0%, var(--purple-200) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-card .card-img-top[src=""]::after,
.course-card .card-img-top:not([src])::after {
  content: '📷';
  font-size: 3rem;
  opacity: 0.5;
}

.course-card .card-body {
  padding: 1.5rem;
}

.course-card .card-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  color: var(--gray-900);
}

.course-card .card-text {
  color: var(--gray-600);
  margin-bottom: 1rem;
  font-size: 0.9375rem;
}

.quick-search {
  background: white;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  padding: 2rem;
  height: 100%;
}

.quick-search h5 {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 1rem;
}

.quick-search .form-control,
.quick-search .form-select {
  border-radius: var(--radius-md);
  border: 2px solid var(--gray-200);
  padding: 0.75rem 1rem;
  transition: all 0.2s ease;
}

.quick-search .form-control:focus,
.quick-search .form-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.feature-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
  display: block;
}

.feature-box {
  background: white;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  border: 2px solid var(--gray-200);
  transition: all 0.3s ease;
  height: 100%;
  text-align: center;
}

.feature-box:hover {
  border-color: var(--primary);
  background: var(--gradient-subtle);
  transform: translateY(-6px) scale(1.05);
  box-shadow: var(--shadow-lg);
}

.feature-box:hover .feature-icon {
  animation: pulse 1s ease-in-out infinite;
  transform: scale(1.2);
}

.feature-box .fw-semibold {
  font-size: 1rem;
  font-weight: 600;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
}

.feature-box .text-muted {
  font-size: 0.875rem;
  color: var(--gray-600);
}

@media (max-width: 768px) {
  .hero-section {
    padding: 60px 0 50px;
  }
  
  .hero-section h1 {
    font-size: 2rem;
  }
  
  .hero-section .lead {
    font-size: 1rem;
  }
}
</style>
