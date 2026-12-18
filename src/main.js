import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { setupAdminApiAuth } from './config/adminAuthInterceptor'
import '@fortawesome/fontawesome-free/css/all.min.css'

setupAdminApiAuth(router)

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
