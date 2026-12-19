import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import FormView from './views/FormView.vue'
import './style.css'

// Hash history: GitHub Pages has no SPA fallback, so hash URLs are the only
// way to keep deep links and refreshes working on a static host.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/form/:id', name: 'form', component: FormView },
  ],
})

createApp(App).use(router).mount('#app')
