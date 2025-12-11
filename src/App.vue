<template>
  <div>
    <nav class="navbar navbar-expand-lg navbar-light bg-light px-3">
      <RouterLink class="navbar-brand fw-bold" to="/">스마트 관광 경로</RouterLink>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarSupportedContent"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse show" id="navbarSupportedContent">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/map">카카오 지도</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink class="nav-link" to="/routes/public">루트 게시판</RouterLink>
          </li>
        </ul>

        <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
          <li v-if="!loggedIn" class="nav-item">
            <RouterLink class="nav-link" to="/login">로그인</RouterLink>
          </li>
          <li v-else class="nav-item">
            <RouterLink class="nav-link" to="/plans">내 여행 계획</RouterLink>
          </li>
          <li v-if="!loggedIn" class="nav-item">
            <RouterLink class="nav-link" to="/signup">회원가입</RouterLink>
          </li>
          <li v-else class="nav-item">
            <button class="btn btn-outline-danger btn-sm" @click="logout">로그아웃</button>
          </li>
        </ul>
      </div>
    </nav>

    <main class="container-fluid mt-3">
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
main {
  min-height: calc(100vh - 56px);
}
</style>
