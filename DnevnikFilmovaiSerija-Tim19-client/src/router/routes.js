const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        component: () => import('pages/IndexPage.vue'),
      },
      {
        path: 'dnevnik',
        component: () => import('pages/MojDnevnik.vue'),
      },
      {
        path: 'favoriti',
        component: () => import('pages/MojiFavoriti.vue'),
      },
      {
        path: 'profil',
        component: () => import('pages/MojProfil.vue'),
      }
    ]
  },
  {
    path: '/Admin',
    component: () => import('layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '/AdminUsers',  meta: { requiresAuth: true }, component: () => import('pages/Admin/AdminUsers.vue') },
      { path: '/AdminMovies', meta: { requiresAuth: true }, component: () => import('pages/Admin/AdminMovies.vue') },
      { path: '/AdminSeries', meta: { requiresAuth: true }, component: () => import('pages/Admin/AdminSeries.vue') },
      { path: '/AdminStats',  meta: { requiresAuth: true }, component: () => import('pages/Admin/AdminStats.vue') }
    ]
  },
  {
    path: '/login',
    component: () => import('layouts/LoginPageLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('pages/Login/LoginIndex.vue')
      }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  },
  
  
]

export default routes
