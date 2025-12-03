// src/utils/auth.js
import { ref } from 'vue'

const TOKEN_KEY = 'accessToken'

// ✅ 전역 로그인 상태 (반응형)
export const authState = ref(!!localStorage.getItem(TOKEN_KEY))

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
  authState.value = true // 로그인 상태로 변경
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  authState.value = false // 로그아웃 상태로 변경
}

export function isLoggedIn() {
  return authState.value
}
