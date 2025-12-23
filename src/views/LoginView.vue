<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-icon">🔐</div>
        <h2 class="auth-title">로그인</h2>
        <p class="auth-subtitle"><strong>여기 가봐</strong>에 오신 것을 환영합니다</p>
      </div>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>

      <form @submit.prevent="onSubmit" class="auth-form">
        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">📧</span>
            이메일
          </label>
          <input
            v-model="email"
            type="email"
            class="form-control"
            placeholder="example@email.com"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">🔑</span>
            비밀번호
          </label>
          <input
            v-model="password"
            type="password"
            class="form-control"
            placeholder="비밀번호를 입력하세요"
            required
          />
        </div>

        <button class="btn btn-primary btn-auth w-100" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          {{ loading ? '로그인 중...' : '로그인' }}
        </button>
      </form>

      <div class="auth-footer">
        <p class="text-muted mb-0">
          아직 계정이 없나요?
          <button class="btn-link" @click="$router.push('/signup')">
            회원가입
          </button>
        </p>
      </div>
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
    const token = res.data.accessToken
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

<style scoped>
.auth-container {
  min-height: calc(100vh - 80px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: var(--gradient-primary);
  position: relative;
  overflow: hidden;
}

.auth-container::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: move 20s linear infinite;
}

@keyframes move {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(50px, 50px);
  }
}

.auth-card {
  background: white;
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  padding: 3rem;
  width: 100%;
  max-width: 450px;
  position: relative;
  z-index: 1;
  transition: all var(--transition-base);
  border-top: 4px solid var(--primary);
}

.auth-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.auth-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--gray-900);
  margin-bottom: 0.5rem;
}

.auth-subtitle {
  color: var(--gray-600);
  font-size: 0.9375rem;
  margin-bottom: 0;
}

.auth-form {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--gray-700);
  margin-bottom: 0.5rem;
}

.label-icon {
  font-size: 1.125rem;
}

.form-control {
  padding: 0.875rem 1rem;
  font-size: 1rem;
  border: 2px solid var(--gray-200);
  border-radius: var(--radius-md);
  transition: all 0.2s ease;
}

.form-control:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.btn-auth {
  padding: 0.875rem;
  font-size: 1.125rem;
  font-weight: 600;
  border-radius: var(--radius-md);
  margin-top: 0.5rem;
}

.auth-footer {
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid var(--gray-200);
}

.btn-link {
  background: none;
  border: none;
  color: var(--primary);
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
  transition: color 0.2s ease;
}

.btn-link:hover {
  color: var(--primary-dark);
}

@media (max-width: 768px) {
  .auth-card {
    padding: 2rem 1.5rem;
  }
  
  .auth-title {
    font-size: 1.75rem;
  }
}
</style>
