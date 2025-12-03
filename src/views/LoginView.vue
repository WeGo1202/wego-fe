<template>
  <div class="row justify-content-center">
    <div class="col-md-4">
      <h3 class="mb-3">로그인</h3>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form @submit.prevent="onSubmit">
        <div class="mb-3">
          <label class="form-label">이메일</label>
          <input v-model="email" type="email" class="form-control" required />
        </div>

        <div class="mb-3">
          <label class="form-label">비밀번호</label>
          <input v-model="password" type="password" class="form-control" required />
        </div>

        <button class="btn btn-primary w-100" :disabled="loading">
          {{ loading ? '로그인 중...' : '로그인' }}
        </button>
      </form>

      <button class="btn btn-link mt-2" @click="$router.push('/signup')">
        아직 계정이 없나요? 회원가입
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../api/axios'
import { saveToken } from '../utils/auth'

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const router = useRouter()
const route = useRoute()

const onSubmit = async () => {
  error.value = ''
  loading.value = true
  try {
    const res = await api.post('/api/auth/login', {
      email: email.value,
      password: password.value,
    })
    const token = res.data.accessToken // 백엔드에서 TokenResponse(accessToken) 기준
    saveToken(token)

    const redirect = route.query.redirect || '/map'
    router.push(redirect)
  } catch (e) {
    error.value = '이메일 또는 비밀번호가 올바르지 않습니다.'
    e
  } finally {
    loading.value = false
  }
}
</script>
