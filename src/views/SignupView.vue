<template>
  <div class="row justify-content-center">
    <div class="col-md-4">
      <h3 class="mb-3">회원가입</h3>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>
      <div v-if="success" class="alert alert-success">
        회원가입이 완료되었습니다. 로그인해 주세요.
      </div>

      <form @submit.prevent="onSubmit">
        <div class="mb-3">
          <label class="form-label">이메일</label>
          <input v-model="email" type="email" class="form-control" required />
        </div>

        <div class="mb-3">
          <label class="form-label">비밀번호 (8자 이상)</label>
          <input v-model="password" type="password" minlength="8" class="form-control" required />
        </div>

        <div class="mb-3">
          <label class="form-label">이름</label>
          <input v-model="name" type="name" class="form-control" required />
        </div>

        <div class="mb-3">
          <label class="form-label">닉네임</label>
          <input v-model="nickname" type="nickname" class="form-control" required />
        </div>

        <div class="mb-3">
          <label class="form-label">전화번호</label>
          <input v-model="phone" type="phone" class="form-control" required />
        </div>

        <button class="btn btn-primary w-100" :disabled="loading">
          {{ loading ? '가입 중...' : '가입하기' }}
        </button>
      </form>

      <button class="btn btn-link mt-2" @click="$router.push('/login')">
        이미 계정이 있나요? 로그인
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import api from '../api/axios'

const email = ref('')
const password = ref('')
const name = ref('')
const nickname = ref('')
const phone = ref('')
const error = ref('')
const success = ref(false)
const loading = ref(false)

const onSubmit = async () => {
  error.value = ''
  success.value = false
  loading.value = true
  try {
    await api.post('/api/auth/signup', {
      email: email.value,
      password: password.value,
      name: name.value,
      nickname: nickname.value,
      phone: phone.value
    })
    success.value = true
  } catch (e) {
    error.value = '회원가입에 실패했습니다. 이미 존재하는 이메일일 수 있습니다.'
    e
  } finally {
    loading.value = false
  }
}
</script>
