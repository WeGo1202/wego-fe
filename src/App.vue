<template>
  <div class="app-wrapper">
    <nav class="navbar navbar-expand-lg navbar-modern">
      <div class="container-fluid px-4">
        <RouterLink class="navbar-brand" to="/">
          <span class="brand-icon">🗺️</span>
          <span class="brand-text">스마트 관광 경로</span>
        </RouterLink>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarSupportedContent">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/map">
                <span class="nav-icon">📍</span>
                <span>지도 탐색</span>
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/routes/public">
                <span class="nav-icon">📋</span>
                <span>루트 게시판</span>
              </RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/ai">
                <span class="nav-icon">✨</span>
                <span>AI 경로 추천</span>
              </RouterLink>
            </li>
          </ul>

          <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-center">
            <li v-if="!loggedIn" class="nav-item">
              <RouterLink class="nav-link" to="/login">로그인</RouterLink>
            </li>
            <li v-else class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span class="nav-icon">👤</span>
                <span>내 계정</span>
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li>
                  <RouterLink class="dropdown-item" to="/plans">
                    <span class="dropdown-icon">📅</span>
                    내 여행 계획
                  </RouterLink>
                </li>
                <li>
                  <RouterLink class="dropdown-item" to="/my/routes">
                    <span class="dropdown-icon">🗂️</span>
                    내 루트 관리
                  </RouterLink>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <button class="dropdown-item text-danger" @click="logout">
                    <span class="dropdown-icon">🚪</span>
                    로그아웃
                  </button>
                </li>
              </ul>
            </li>
            <li v-if="!loggedIn" class="nav-item">
              <RouterLink class="btn btn-primary btn-sm ms-2" to="/signup">
                회원가입
              </RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterView, RouterLink, useRouter } from 'vue-router'
import { authState, clearToken } from './utils/auth'
import 'bootstrap/dist/css/bootstrap.min.css'

const router = useRouter()

// ✅ authState(reactive)를 기반으로 computed 생성
const loggedIn = computed(() => authState.value)

const logout = () => {
  clearToken() // 토큰 삭제 + authState=false
  router.push('/login') // 로그인 페이지로 이동
}
</script>

<style scoped>
.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar-modern {
  background: white;
  box-shadow: var(--shadow-md);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 1000;
  border-bottom: 3px solid transparent;
  background-image: linear-gradient(white, white), var(--gradient-primary);
  background-origin: border-box;
  background-clip: padding-box, border-box;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary) !important;
  text-decoration: none;
}

.brand-icon {
  font-size: 1.5rem;
}

.brand-text {
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  transition: all var(--transition-fast);
}

.brand-text:hover {
  background: var(--gradient-mix);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-icon {
  margin-right: 0.25rem;
  font-size: 1rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.dropdown-icon {
  margin-right: 0.5rem;
}

.dropdown-menu {
  border: none;
  box-shadow: var(--shadow-lg);
  border-radius: var(--radius-md);
  padding: 0.5rem;
  margin-top: 0.5rem;
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 0.625rem 1rem;
  border-radius: var(--radius-sm);
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background-color: var(--gray-100);
  color: var(--primary);
}

.main-content {
  flex: 1;
  padding: 0;
}
</style>
