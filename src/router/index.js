import { createRouter, createWebHistory } from 'vue-router'
import HomeView       from '../views/HomeView.vue'
import MarketplaceView from '../views/MarketplaceView.vue'
import CarDetailsView  from '../views/CarDetailsView.vue'
import SellView        from '../views/SellView.vue'
import CompareView     from '../views/CompareView.vue'
import EmpresaView     from '../views/EmpresaView.vue'
import ServicosView    from '../views/ServicosView.vue'
import BlogView        from '../views/BlogView.vue'
import ContactoView    from '../views/ContactoView.vue'
import LoginView       from '../views/LoginView.vue'
import AdminView       from '../views/AdminView.vue'
import ClientDashboardView from '../views/ClientDashboardView.vue'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/',          name: 'home',        component: HomeView        },
    { path: '/cars',      name: 'cars',        component: MarketplaceView },
    { path: '/car/:id',   name: 'car-details', component: CarDetailsView  },
    { path: '/sell',      name: 'sell',        component: SellView        },
    { path: '/compare',   name: 'compare',     component: CompareView     },
    { path: '/empresa',   name: 'empresa',     component: EmpresaView     },
    { path: '/servicos',  name: 'servicos',    component: ServicosView    },
    { path: '/blog',      name: 'blog',        component: BlogView        },
    { path: '/contacto',  name: 'contacto',    component: ContactoView    },
    { path: '/login',     name: 'login',       component: LoginView       },
    { path: '/minha-conta', name: 'client-dashboard', component: ClientDashboardView, meta: { requiresAuth: true } },
    { path: '/admin',     name: 'admin',       component: AdminView, meta: { requiresAuth: true, requiresAdmin: true } },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'home' }
  }
  return true
})

export default router
