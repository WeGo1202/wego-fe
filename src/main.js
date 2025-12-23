import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 기본 타이틀 설정
document.title = '여기 가봐'

const app = createApp(App)

app.use(router)

// 라우터 변경 시 타이틀 업데이트
router.afterEach((to) => {
  const titles = {
    home: '여기 가봐',
    login: '로그인 - 여기 가봐',
    signup: '회원가입 - 여기 가봐',
    map: '지도 탐색 - 여기 가봐',
    'my-plans': '내 여행 계획 - 여기 가봐',
    'route-board': '루트 게시판 - 여기 가봐',
    RouteDetail: '루트 상세 - 여기 가봐',
    MyRoutesManage: '내 루트 관리 - 여기 가봐',
    AttractionDetail: '관광지 상세 - 여기 가봐',
    AiRoute: 'AI 경로 추천 - 여기 가봐',
  }
  
  document.title = titles[to.name] || '여기 가봐'
})

app.mount('#app')
