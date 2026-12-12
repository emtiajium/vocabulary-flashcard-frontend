<template>
    <ion-page>
        <ion-content :fullscreen="true" id="sign-in">
            <ion-row class="display-flex ion-justify-content-center">
                <ion-col
                    sizeXs="12"
                    sizeSm="12"
                    sizeMd="12"
                    sizeLg="12"
                    sizeXl="12"
                    style="padding-top: unset; padding-bottom: unset"
                >
                    <div class="swiper">
                        <div class="swiper-wrapper">
                            <div class="swiper-slide">
                                <intro :current-index="0" />
                            </div>
                            <div class="swiper-slide">
                                <intro :current-index="1" />
                            </div>
                            <div class="swiper-slide">
                                <intro :current-index="2" />
                            </div>
                            <div class="swiper-slide">
                                <intro :current-index="3" />
                            </div>
                            <div class="swiper-slide">
                                <div class="display-flex ion-justify-content-center">
                                    <div>
                                        <div v-if="isAndroid" class="display-flex ion-justify-content-center">
                                            <ion-button
                                                class="android-google-sign-in"
                                                color="primary"
                                                fill="solid"
                                                @click="handleClick()"
                                            >
                                                <font-awesome-icon
                                                    :icon="faGoogle"
                                                    slot="start"
                                                    class="google-sign-in-icon"
                                                    aria-hidden="true"
                                                />
                                                Continue with Google
                                            </ion-button>
                                        </div>

                                        <div
                                            v-show="!isAndroid"
                                            id="google-sign-in"
                                            ref="googleSignIn"
                                            class="display-flex ion-justify-content-center"
                                        ></div>

                                        <div class="display-flex ion-justify-content-center ion-padding-top">
                                            <ion-card-subtitle class="ion-text-center link-container">
                                                By creating your account, you agree with our
                                                <router-link to="/privacy-policy"> Privacy Policy </router-link>
                                            </ion-card-subtitle>
                                        </div>

                                        <div
                                            v-if="!isAndroid"
                                            class="display-flex ion-justify-content-center google-play-container"
                                        >
                                            <a
                                                href="https://play.google.com/store/apps/details?id=com.emtiajium.firecracker.collaborative.vocab.practice&pcampaignid=pcampaignidMKT-Other-global-all-co-prtnr-py-PartBadge-Mar2515-1"
                                                target="_blank"
                                                class="display-flex ion-justify-content-center"
                                            >
                                                <img
                                                    alt="Get it on Google Play"
                                                    src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                                                    class="google-play"
                                                />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="swiper-pagination"></div>
                    </div>
                </ion-col>
            </ion-row>
        </ion-content>
    </ion-page>
</template>

<script lang="ts">
import { IonButton, IonContent, IonPage, IonCardSubtitle, IonRow, useBackButton, IonCol } from '@ionic/vue';
import { defineComponent } from 'vue';
import GoogleAuthentication from '@/utils/GoogleAuthentication';
import User from '@/domains/User';
import HttpHandler from '@/utils/HttpHandler';
import Toast from '@/utils/Toast';
import NativeStorage from '@/utils/NativeStorage';
import MessageDB from '@/utils/MessageDB';
import BackButtonHandlerPriority from '@/domains/BackButtonHandlerPriority';
import { App } from '@capacitor/app';
import Alert from '@/utils/Alert';
import Intro from '@/views/kick-off/Intro.vue';
import Platform from '@/utils/Platform';
import { faGoogle } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { FirecrackerError } from '@/domains/FirecrackerError';
import Swiper from 'swiper';
import { Pagination } from 'swiper/modules';

export default defineComponent({
    name: 'SignIn',
    components: {
        IonCol,
        FontAwesomeIcon,
        Intro,
        IonButton,
        IonContent,
        IonPage,
        IonRow,
        IonCardSubtitle,
    },
    setup() {
        useBackButton(BackButtonHandlerPriority.SIGN_IN, async () => {
            await App.exitApp();
        });
    },
    async ionViewDidEnter() {
        this.initSwiper();
        this.isAndroid = await Platform.isAndroid();
        if (!this.isAndroid) {
            try {
                await GoogleAuthentication.loadWebButton(this.$refs.googleSignIn as HTMLElement, this.handleClick);
            } catch {
                await Toast.present(MessageDB.networkError, 'error');
            }
        }
    },
    data() {
        return {
            swiper: undefined as unknown as Swiper,
            isAndroid: true,
            faGoogle,
        };
    },
    methods: {
        initSwiper(): void {
            if (this.swiper) {
                return;
            }
            this.swiper = new Swiper('.swiper', {
                modules: [Pagination],
                init: true,
                rewind: true,
                spaceBetween: 10,
                pagination: {
                    clickable: true,
                    el: '.swiper-pagination',
                },
            });
        },

        // eslint-disable-next-line consistent-return
        async handleClick(idToken?: string): Promise<void> {
            if (await this.isGoodbye()) {
                return this.handleSignIn(idToken);
            }

            await Alert.presentConfirm({
                message: `"Firecracker Vocabulary Flashcards" will collect your name, email address, and photo.`,
                confirmLabel: 'Proceed',
                cancelLabel: 'Deny',
                onConfirm: () => {
                    return this.handleSignIn(idToken);
                },
                onCancel: async () => {
                    if (!this.isAndroid) {
                        await GoogleAuthentication.signOut();
                    }
                },
            });
        },

        async handleSignIn(webIdToken?: string): Promise<void> {
            try {
                const idToken = this.isAndroid ? await GoogleAuthentication.androidSignIn() : webIdToken;
                if (!idToken) {
                    throw new Error('Google did not return an ID token');
                }
                await this.persistUser(idToken);
                await NativeStorage.setIsAuthenticated(true);
                await this.$router.replace((await this.isGoodbye()) ? '/goodbye' : '/authenticated-home');
            } catch (error) {
                if (
                    (error as FirecrackerError).error &&
                    ['popup_closed_by_user', 'access_denied'].includes((error as FirecrackerError).error as string)
                ) {
                    // https://developers.google.com/identity/sign-in/web/reference
                } else {
                    await Toast.present(MessageDB.networkError, 'error');
                }
            }
        },

        async persistUser(idToken: string): Promise<void> {
            await HttpHandler.post<{ idToken: string }, User>(`/v1/users`, { idToken });
        },

        async isGoodbye(): Promise<boolean> {
            return (await NativeStorage.getGoodBye()) === 'okay!';
        },
    },
});
</script>

<style scoped>
.android-google-sign-in {
    --background-focused-opacity: 0;
    --background-hover-opacity: 0.05;
    min-height: var(--touch-target);
}

.android-google-sign-in::part(native):focus-visible {
    outline: 2px solid var(--ion-color-primary);
    outline-offset: 2px;
}

.google-sign-in-icon {
    width: var(--icon-md);
    height: var(--icon-md);
    margin-inline-end: var(--space-xs);
}

.google-play-container {
    padding-top: calc(var(--ion-padding) * 6);
}

.google-play {
    width: 100%;
}

/* Extra small devices (phones, 600px and down) */
@media only screen and (max-width: 600px) {
    .google-play {
        width: 50%;
    }
}

/* Small devices (portrait tablets and large phones, 600px and up) */
@media only screen and (min-width: 600px) {
    .google-play {
        width: 40%;
    }
}

/* Medium devices (landscape tablets, 768px and up) */
@media only screen and (min-width: 768px) {
    .google-play {
        width: 40%;
    }
}

/* Large devices (laptops/desktops, 992px and up) */
@media only screen and (min-width: 992px) {
    .google-play {
        width: 35%;
    }
}

/* Extra large devices (large laptops and desktops, 1200px and up) */
@media only screen and (min-width: 1200px) {
    .google-play {
        width: 30%;
    }
}

.swiper {
    width: 100%;
    height: 100vh;
    /* why svh? check https://www.youtube.com/watch?v=ru3U8MHbFFI */
    height: 100svh;
}

.swiper-slide {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--ion-padding);
    background: var(--ion-card-background);
    background-image: radial-gradient(circle at 50% 0%, rgba(var(--ion-color-primary-rgb), 0.1), transparent 60%);
}

.link-container {
    max-width: 32rem;
    --color: var(--ion-text-color-step-300);
}
</style>
