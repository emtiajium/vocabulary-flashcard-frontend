import 'reflect-metadata';
import '@/styles/main.css';
import { createApp, nextTick } from 'vue';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { IonicVue } from '@ionic/vue';
import App from '@/App.vue';
import router from '@/router';
import { initTheme } from '@/utils/dark-mode';
import { isStoreScreenshotMode, startStoreScreenshotSession } from '@/store-screenshot';

const StartupSplash = registerPlugin<{ ready(): Promise<void> }>('StartupSplash');

async function bootstrap(): Promise<void> {
    if (isStoreScreenshotMode()) {
        // Development-only: land on authenticated screens for the Play Store
        // screenshot pipeline without going through Google Sign-In.
        await startStoreScreenshotSession();
    }

    const app = createApp(App)
        .use(IonicVue, {
            mode: 'md',
        })
        .use(router);

    await router.isReady();
    await initTheme();
    app.mount('#app');

    if (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('StartupSplash')) {
        await nextTick();
        // Let the mounted Ionic outlet lay out before dismissing the native splash.
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                void StartupSplash.ready().catch(console.error);
            });
        });
    }
}

bootstrap();
