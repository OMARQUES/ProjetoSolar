import { createApp } from 'vue';

import App from './App.vue';
import 'leaflet/dist/leaflet.css';
import { setupLeafletDefaultIcons } from './lib/leaflet-icons';
import { router } from './router';
import './style.css';

setupLeafletDefaultIcons();
createApp(App).use(router).mount('#app');
