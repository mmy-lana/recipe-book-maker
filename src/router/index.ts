import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'feed',
    component: () => import('@/pages/FeedPage.vue'),
  },
  {
    path: '/create',
    name: 'create',
    component: () => import('@/pages/CreatePage.vue'),
  },
  {
    path: '/edit/:id',
    name: 'edit',
    component: () => import('@/pages/EditPage.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 80 }
    return { top: 0 }
  },
})
