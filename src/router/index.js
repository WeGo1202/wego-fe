import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import MapView from '../views/MapView.vue'
import MyPlansView from '../views/MyPlansView.vue'
import RouteBoardView from '../views/RouteBoardView.vue'
import RouteDetailView from '../views/RouteDetailView.vue'
import MyRoutesManageView from '../views/MyRoutesManageView.vue'
import AttractionDetailView from '../views/AttractionDetailView.vue'
import AiRouteView from '../views/AiRouteView.vue'
import { isLoggedIn } from '../utils/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignupView,
    },
    {
      path: '/map',
      name: 'map',
      component: MapView,
      meta: { requiresAuth: true },
    },
    {
      path: '/plans',
      name: 'my-plans',
      component: MyPlansView,
      meta: { requiresAuth: true },
    },
    {
      path: '/routes/public',
      name: 'route-board',
      component: RouteBoardView,
    },
    {
      path: '/routes/:id',
      name: 'RouteDetail',
      component: RouteDetailView,
      props: true,
    },
    {
      path: '/my/routes',
      name: 'MyRoutesManage',
      component: MyRoutesManageView,
      meta: { requiresAuth: true },
    },
    {
      path: '/attractions/:id',
      name: 'AttractionDetail',
      component: AttractionDetailView,
      props: true,
    },
    {
      path: '/ai',
      name: 'AiRoute',
      component: AiRouteView,
      meta: {
        requiresAuth: true,
      },
    },
  ],
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !isLoggedIn()) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
