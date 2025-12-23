<template>
  <div class="app-wrapper" @mousemove="handleMouseMove">
    <!-- 사이드바 -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed, 'mobile-open': sidebarMobileOpen }">
      <div class="sidebar-header">
        <RouterLink class="sidebar-brand" to="/" @click="closeSidebarMobile">
          <span class="brand-icon">🗺️</span>
          <span class="brand-text fw-bold" v-show="!sidebarCollapsed">여기 가봐</span>
        </RouterLink>
        <button class="sidebar-toggle" @click="toggleSidebar" aria-label="Toggle sidebar">
          <span class="toggle-icon">☰</span>
        </button>
      </div>
      
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/" @click="closeSidebarMobile">
              <span class="nav-icon">🏠</span>
              <span class="nav-text" v-show="!sidebarCollapsed">홈</span>
            </RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/map" @click="closeSidebarMobile">
              <span class="nav-icon">📍</span>
              <span class="nav-text" v-show="!sidebarCollapsed">지도 탐색</span>
            </RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/routes/public" @click="closeSidebarMobile">
              <span class="nav-icon">📋</span>
              <span class="nav-text" v-show="!sidebarCollapsed">루트 게시판</span>
            </RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/ai" @click="closeSidebarMobile">
              <span class="nav-icon">✨</span>
              <span class="nav-text" v-show="!sidebarCollapsed">AI 경로 추천</span>
            </RouterLink>
          </li>
        </ul>
        
        <div class="sidebar-divider" v-show="!sidebarCollapsed"></div>
        
        <ul class="nav-list" v-if="loggedIn">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/plans" @click="closeSidebarMobile">
              <span class="nav-icon">📅</span>
              <span class="nav-text" v-show="!sidebarCollapsed">내 여행 계획</span>
            </RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/my/routes" @click="closeSidebarMobile">
              <span class="nav-icon">🗂️</span>
              <span class="nav-text" v-show="!sidebarCollapsed">내 루트 관리</span>
            </RouterLink>
          </li>
        </ul>
        
        <div class="sidebar-footer">
          <div v-if="!loggedIn" class="sidebar-auth">
            <RouterLink class="btn btn-primary btn-sm w-100 mb-2" to="/login" @click="closeSidebarMobile">
              로그인
            </RouterLink>
            <RouterLink class="btn btn-outline-primary btn-sm w-100" to="/signup" @click="closeSidebarMobile">
              회원가입
            </RouterLink>
          </div>
          <button v-else class="btn btn-outline-primary btn-sm w-100" @click="logout">
            로그아웃
          </button>
        </div>
      </nav>
    </aside>

    <!-- 메인 콘텐츠 영역 -->
    <div class="main-wrapper">
      <!-- 상단 네비게이션 바 (모바일용) -->
      <nav class="top-navbar navbar-modern">
        <div class="container-fluid px-4">
          <button class="mobile-menu-toggle" @click="toggleSidebarMobile">
            <span>☰</span>
          </button>
          <RouterLink class="navbar-brand" to="/">
            <span class="brand-text fw-bold">여기 가봐</span>
          </RouterLink>
        </div>
      </nav>

      <!-- 메인 콘텐츠 -->
      <main class="main-content scroll-reveal">
        <div class="content-inner">
          <RouterView />
        </div>
      </main>
    </div>

    <!-- 마우스 커서 효과 -->
    <div class="mouse-cursor" :style="{ left: mouseX + 'px', top: mouseY + 'px' }"></div>
    
    <!-- 모바일 사이드바 오버레이 -->
    <div 
      v-if="sidebarMobileOpen" 
      class="sidebar-overlay" 
      @click="closeSidebarMobile"
    ></div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterView, RouterLink, useRouter } from 'vue-router'
import { authState, clearToken } from './utils/auth'
import 'bootstrap/dist/css/bootstrap.min.css'

const router = useRouter()

// ✅ authState(reactive)를 기반으로 computed 생성
const loggedIn = computed(() => authState.value)

const logout = () => {
  clearToken()
  router.push('/login')
}

// 사이드바 상태 관리
const sidebarCollapsed = ref(false)
const sidebarMobileOpen = ref(false)

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const toggleSidebarMobile = () => {
  sidebarMobileOpen.value = !sidebarMobileOpen.value
}

const closeSidebarMobile = () => {
  sidebarMobileOpen.value = false
}

// 마우스 추적
const mouseX = ref(0)
const mouseY = ref(0)

const handleMouseMove = (e) => {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
}

// 스크롤 애니메이션
const handleScroll = () => {
  const reveals = document.querySelectorAll('.scroll-reveal')
  reveals.forEach((element) => {
    const windowHeight = window.innerHeight
    const elementTop = element.getBoundingClientRect().top
    const elementVisible = 150

    if (elementTop < windowHeight - elementVisible) {
      element.classList.add('revealed')
    }
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  handleScroll() // 초기 체크
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.app-wrapper {
  min-height: 100vh;
  display: flex;
  position: relative;
  background: var(--white);
}

/* 사이드바 스타일 */
.sidebar {
  width: var(--sidebar-width);
  background: var(--white);
  border-right: 1px solid var(--gray-200);
  display: flex;
  flex-direction: column;
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 1000;
  transition: all var(--transition-base);
  box-shadow: var(--shadow-md);
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed-width);
}

.sidebar-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid var(--purple-300);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--gradient-primary);
  color: var(--white);
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--white);
  text-decoration: none;
  transition: all var(--transition-fast);
}

.sidebar-brand:hover {
  transform: scale(1.05);
}

.brand-icon {
  font-size: 1.5rem;
  transition: transform var(--transition-base);
}

.sidebar-brand:hover .brand-icon {
  transform: rotate(15deg);
}

.brand-text {
  white-space: nowrap;
  transition: opacity var(--transition-base);
  font-weight: 800 !important;
  letter-spacing: 0.05em;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.sidebar-toggle {
  background: transparent;
  border: 2px solid var(--white);
  color: var(--white);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  padding: 0;
}

.sidebar-toggle:hover {
  background: var(--white);
  color: var(--gray-900);
  transform: rotate(90deg);
}

.toggle-icon {
  font-size: 1.25rem;
  transition: transform var(--transition-base);
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin: 0.25rem 0;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1.25rem;
  color: var(--gray-700);
  text-decoration: none;
  transition: all var(--transition-fast);
  position: relative;
  border-left: 3px solid transparent;
  margin: 0 0.5rem;
  border-radius: var(--radius-sm);
}

.nav-link:hover {
  background: var(--purple-50);
  color: var(--primary);
  border-left-color: var(--primary);
  transform: translateX(4px);
}

.nav-link.router-link-active {
  background: var(--gradient-primary);
  color: var(--white);
  border-left-color: var(--white);
}

.nav-icon {
  font-size: 1.25rem;
  width: 24px;
  text-align: center;
  transition: transform var(--transition-base);
}

.nav-link:hover .nav-icon {
  transform: scale(1.2);
}

.nav-text {
  white-space: nowrap;
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: opacity var(--transition-base);
}

.sidebar-divider {
  height: 1px;
  background: var(--gray-200);
  margin: 1rem 1.25rem;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid var(--purple-200);
  background: var(--purple-50);
}

.sidebar-auth {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

/* 메인 콘텐츠 영역 */
.main-wrapper {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left var(--transition-base);
}

.sidebar.collapsed ~ .main-wrapper {
  margin-left: var(--sidebar-collapsed-width);
}

.top-navbar {
  display: none;
  background: var(--white);
  box-shadow: var(--shadow-md);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 999;
  border-bottom: 1px solid var(--gray-200);
}

.mobile-menu-toggle {
  background: transparent;
  border: 2px solid var(--primary);
  color: var(--primary);
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  font-size: 1.25rem;
}

.mobile-menu-toggle:hover {
  background: var(--primary);
  color: var(--white);
  transform: rotate(90deg);
}

.main-content {
  flex: 1;
  padding: 2rem;
  background: var(--white);
  min-height: calc(100vh - 80px);
}

.content-inner {
  max-width: 1400px;
  margin: 0 auto;
  animation: fadeInUp 0.6s ease-out;
}

/* 마우스 커서 효과 */
.mouse-cursor {
  position: fixed;
  width: 20px;
  height: 20px;
  border: 2px solid var(--primary);
  border-radius: 50%;
  pointer-events: none;
  z-index: 9999;
  transform: translate(-50%, -50%);
  transition: width 0.3s, height 0.3s, opacity 0.3s;
  opacity: 0.5;
  mix-blend-mode: difference;
}

.app-wrapper:hover .mouse-cursor {
  opacity: 1;
}

/* 사이드바 오버레이 */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  animation: fadeIn 0.3s ease-out;
  backdrop-filter: blur(4px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 반응형 디자인 */
@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
    box-shadow: var(--shadow-xl);
  }
  
  .sidebar.mobile-open {
    transform: translateX(0);
  }
  
  .main-wrapper {
    margin-left: 0;
  }
  
  .top-navbar {
    display: block;
  }
  
  .sidebar.collapsed ~ .main-wrapper {
    margin-left: 0;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 1rem;
  }
  
  .sidebar {
    width: 280px;
  }
  
  .sidebar.collapsed {
    width: 280px;
  }
}

/* 스크롤 애니메이션 */
.scroll-reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.scroll-reveal.revealed {
  opacity: 1;
  transform: translateY(0);
}

/* 인터랙티브 효과 */
.nav-link,
.btn,
.card {
  position: relative;
  overflow: hidden;
}

.nav-link::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(124, 58, 237, 0.1);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
  z-index: -1;
  opacity: 0.3;
}

.nav-link:hover::before {
  width: 300px;
  height: 300px;
}

.nav-link > * {
  position: relative;
  z-index: 10;
  pointer-events: none;
}
</style>
