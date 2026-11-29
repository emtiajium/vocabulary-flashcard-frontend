<template>
    <ion-page>
        <ion-header class="margin-bottom-4" aria-hidden="true">
            <ion-toolbar>
                <ion-row>
                    <ion-col size="12" class="startup-toolbar">
                        <div class="startup-toolbar-action">
                            <skeleton-text width="var(--icon-md)" height="var(--icon-md)" :animated="false" />
                        </div>
                        <div class="startup-search">
                            <skeleton-text
                                height="var(--touch-target)"
                                border-radius="var(--radius-md)"
                                :animated="false"
                            />
                        </div>
                        <div class="startup-toolbar-action">
                            <skeleton-text width="var(--icon-md)" height="var(--icon-md)" :animated="false" />
                        </div>
                    </ion-col>
                </ion-row>
            </ion-toolbar>
        </ion-header>

        <ion-content :fullscreen="true">
            <div class="visually-hidden" role="status">Checking your session</div>
            <div aria-busy="true">
                <view aria-hidden="true">
                    <ion-row v-for="index in 5" :key="index" class="display-flex ion-justify-content-center">
                        <ion-col sizeXs="12" sizeSm="12" sizeMd="10" sizeLg="8" sizeXl="8">
                            <minified-vocabulary-skeleton />
                        </ion-col>
                    </ion-row>
                </view>
            </div>
        </ion-content>
    </ion-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useRoute } from 'vue-router';
import SkeletonText from '@/views/shared/SkeletonText.vue';
import MinifiedVocabularySkeleton from '@/views/vocab-read/MinifiedVocabularySkeleton.vue';
import NativeStorage from '@/utils/NativeStorage';
import { IonPage, IonHeader, IonToolbar, IonRow, IonCol, IonContent, useBackButton, useIonRouter } from '@ionic/vue';
import { App } from '@capacitor/app';
import Toast from '@/utils/Toast';
import MessageDB from '@/utils/MessageDB';
import BackButtonHandlerPriority from '@/domains/BackButtonHandlerPriority';
import { isHome } from '@/domains/Route';
import HttpHandler from '@/utils/HttpHandler';
import Android from '@/domains/Android';
import Alert from '@/utils/Alert';
import Platform from '@/utils/Platform';
import User from '@/domains/User';

export default defineComponent({
    name: 'Home',
    components: {
        IonPage,
        IonHeader,
        IonToolbar,
        IonRow,
        IonCol,
        IonContent,
        SkeletonText,
        MinifiedVocabularySkeleton,
    },
    setup() {
        const ionRouter = useIonRouter();
        const route = useRoute();

        useBackButton(BackButtonHandlerPriority.HOME, () => {
            if (!ionRouter.canGoBack() || isHome(route.name as string)) {
                App.exitApp();
            }
        });
    },
    async mounted() {
        // we need to remove this block after a while
        await NativeStorage.removeAuthorizedUser().catch(() => {
            // empty block
        });

        await this.init();
        this.assertNotifyingAboutAvailableUpdate().finally();
    },
    methods: {
        async init(): Promise<void> {
            try {
                const localUser = await HttpHandler.get<User>('/v1/users/self');
                if (localUser) {
                    await NativeStorage.setIsAuthenticated(true);
                    await this.$router.replace('/authenticated-home');
                } else {
                    await NativeStorage.setIsAuthenticated(false);
                    await this.$router.replace('/sign-in');
                }
            } catch (error) {
                const { status } = error as Error & { status?: number };

                if (status === 401) {
                    await NativeStorage.setIsAuthenticated(false);
                    await this.$router.replace('/sign-in');
                    return;
                }

                await Toast.present(MessageDB.genericError, 'error');
                await this.$router.replace('/sign-in');
            }
        },
        async assertNotifyingAboutAvailableUpdate(): Promise<void> {
            try {
                const { versionCode, isAndroid } = await Platform.getVersion();
                if (isAndroid) {
                    const { versionCode: latestVersionCode, message } = await HttpHandler.get<Android>('/v1/androids');
                    if (Number.parseInt(versionCode, 10) < latestVersionCode) {
                        this.notifyAboutAvailableUpdate(message);
                    }
                }
            } catch {
                // do nothing
            }
        },
        notifyAboutAvailableUpdate(message?: string): void {
            Alert.presentConfirm({
                message: message || 'There is a newer version available for download. Would you like to update it now?',
                confirmLabel: 'Update',
                cancelLabel: 'No thanks!',
                onConfirm: async () => {
                    window.open(
                        'https://play.google.com/store/apps/details?id=com.emtiajium.firecracker.collaborative.vocab.practice',
                        '_blank',
                    );
                },
            }).finally();
        },
    },
});
</script>

<style scoped>
.startup-toolbar {
    display: flex;
    align-items: center;
    padding-inline: 0;
}

.startup-toolbar-action {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--touch-target);
    height: var(--touch-target);
    flex: 0 0 auto;
}

.startup-search {
    flex: 1 1 auto;
    min-width: 0;
    padding-inline: var(--space-2xs);
}

.startup-toolbar :deep(ion-skeleton-text) {
    --background: var(--ion-toolbar-color);
    opacity: 0.4;
}
</style>
