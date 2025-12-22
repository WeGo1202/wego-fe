<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <div class="auth-icon">✨</div>
        <h2 class="auth-title">회원가입</h2>
        <p class="auth-subtitle">새로운 여행을 시작하세요</p>
      </div>

      <div v-if="error" class="alert alert-danger">{{ error }}</div>
      <div v-if="success" class="alert alert-success">
        회원가입이 완료되었습니다. 로그인해 주세요.
      </div>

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
            비밀번호 (8자 이상)
          </label>
          <input
            v-model="password"
            type="password"
            minlength="8"
            class="form-control"
            placeholder="8자 이상 입력하세요"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">👤</span>
            이름
          </label>
          <input
            v-model="name"
            type="text"
            class="form-control"
            placeholder="이름을 입력하세요"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">🎭</span>
            닉네임
          </label>
          <input
            v-model="nickname"
            type="text"
            class="form-control"
            placeholder="닉네임을 입력하세요"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">📱</span>
            전화번호
          </label>
          <input
            v-model="phone"
            type="tel"
            class="form-control"
            placeholder="010-1234-5678"
            required
          />
        </div>

        <button class="btn btn-primary btn-auth w-100" :disabled="loading">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          {{ loading ? '가입 중...' : '가입하기' }}
        </button>
      </form>

      <div class="auth-footer">
        <p class="text-muted mb-0">
          이미 계정이 있나요?
          <button class="btn-link" @click="$router.push('/login')">
            로그인
          </button>
        </p>
      </div>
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
  max-width: 500px;
  position: relative;
  z-index: 1;
  max-height: 90vh;
  overflow-y: auto;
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
  margin-bottom: 1.25rem;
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
