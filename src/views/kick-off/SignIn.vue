<template>
    <ion-page>
        <ion-content v-show="!introSkipped" id="sign-in">
            <main class="intro-shell">
                <section class="intro-panel" aria-label="Introduction">
                    <div class="display-flex ion-align-items-center ion-justify-content-between">
                        <p ref="introProgress" class="intro-progress" tabindex="-1" aria-live="polite">
                            {{ activeIndex + 1 }} of {{ introSlideCount }}
                        </p>
                        <ion-button fill="clear" class="intro-skip" @click="skipIntro">Skip</ion-button>
                    </div>

                    <div ref="introSwiper" class="swiper">
                        <div class="swiper-wrapper">
                            <div
                                v-for="index in introSlideCount"
                                :key="index"
                                class="swiper-slide"
                                :aria-hidden="activeIndex !== index - 1"
                            >
                                <intro :current-index="index - 1" />
                            </div>
                        </div>
                    </div>

                    <nav
                        class="intro-pagination display-flex ion-justify-content-center"
                        aria-label="Introduction slides"
                    >
                        <button
                            v-for="index in introSlideCount"
                            :key="index"
                            type="button"
                            class="intro-dot"
                            :aria-label="`Go to introduction slide ${index}`"
                            :aria-current="activeIndex === index - 1 ? 'step' : undefined"
                            @click="goToSlide(index - 1)"
                        >
                            <span aria-hidden="true"></span>
                        </button>
                    </nav>

                    <div class="intro-navigation display-flex ion-align-items-center ion-justify-content-between">
                        <ion-button fill="clear" :disabled="activeIndex === 0" @click="goToSlide(activeIndex - 1)">
                            Back
                        </ion-button>
                        <ion-button fill="outline" @click="nextIntro">
                            {{ activeIndex === introSlideCount - 1 ? 'Done' : 'Next' }}
                        </ion-button>
                    </div>
                </section>
            </main>
        </ion-content>

        <ion-footer
            class="sign-in-footer"
            :class="{ 'sign-in-footer--standalone': introSkipped, 'ion-no-border': introSkipped }"
        >
            <section class="sign-in-actions" aria-labelledby="sign-in-heading">
                <img
                    v-if="introSkipped"
                    src="/assets/icon/firecracker-icon.svg"
                    class="sign-in-logo"
                    alt=""
                    width="96"
                    height="96"
                />
                <h1 id="sign-in-heading" ref="signInHeading" tabindex="-1">
                    {{ introSkipped ? 'Firecracker Vocabulary Flashcards' : 'Get started' }}
                </h1>
                <p v-if="introSkipped" class="sign-in-tagline">Learn words. Remember them for longer.</p>
                <div
                    v-if="isAndroid"
                    class="google-sign-in-surface display-flex ion-align-items-center ion-justify-content-center"
                >
                    <ion-button class="android-google-sign-in" fill="solid" shape="round" @click="handleClick()">
                        <img
                            src="/assets/icon/google-g.png"
                            alt=""
                            class="google-sign-in-icon"
                            slot="start"
                            aria-hidden="true"
                        />
                        Continue with Google
                    </ion-button>
                </div>

                <div
                    v-show="!isAndroid"
                    id="google-sign-in"
                    ref="googleSignIn"
                    class="google-sign-in-surface display-flex ion-align-items-center ion-justify-content-center"
                ></div>

                <ion-card-subtitle class="ion-text-center link-container">
                    By creating your account, you agree with our
                    <router-link to="/privacy-policy">Privacy Policy</router-link>
                </ion-card-subtitle>

                <a
                    v-if="!isAndroid"
                    href="https://play.google.com/store/apps/details?id=com.emtiajium.firecracker.collaborative.vocab.practice&pcampaignid=pcampaignidMKT-Other-global-all-co-prtnr-py-PartBadge-Mar2515-1"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="display-flex ion-justify-content-center"
                >
                    <img
                        alt="Get it on Google Play"
                        src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"
                        class="google-play"
                    />
                </a>

                <button v-if="introSkipped" type="button" class="intro-reopen link-action" @click="showIntro">
                    Learn how it works
                </button>
            </section>
        </ion-footer>
    </ion-page>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import { IonButton, IonContent, IonPage, IonCardSubtitle, IonFooter, useBackButton } from '@ionic/vue';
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
import { FirecrackerError } from '@/domains/FirecrackerError';
import Swiper from 'swiper';

export default defineComponent({
    name: 'SignIn',
    components: {
        IonFooter,
        Intro,
        IonButton,
        IonContent,
        IonPage,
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
        await this.$nextTick();
        if (!this.isAndroid) {
            try {
                await GoogleAuthentication.loadWebButton(this.$refs.googleSignIn as HTMLElement, this.handleClick);
            } catch {
                await Toast.present(MessageDB.networkError, 'error');
            }
        }
    },
    beforeUnmount() {
        this.swiper?.destroy();
    },
    data() {
        return {
            swiper: null as Swiper | null,
            introSlideCount: 4,
            activeIndex: 0,
            introSkipped: false,
            isAndroid: true,
        };
    },
    methods: {
        initSwiper(): void {
            if (this.swiper) {
                return;
            }
            const themeStyles = getComputedStyle(document.documentElement);
            const spacing = parseFloat(themeStyles.getPropertyValue('--space-sm'));
            const duration = themeStyles.getPropertyValue('--duration-slow').trim();
            const durationMs = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
            this.swiper = markRaw(
                new Swiper(this.$refs.introSwiper as HTMLElement, {
                    spaceBetween: spacing || 0,
                    speed: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : durationMs || 0,
                    on: {
                        slideChange: (swiper: Swiper): void => {
                            this.activeIndex = swiper.activeIndex;
                        },
                    },
                }),
            );
        },

        goToSlide(index: number): void {
            if (index >= 0 && index < this.introSlideCount) {
                this.swiper?.slideTo(index);
            }
        },

        async nextIntro(): Promise<void> {
            if (this.activeIndex === this.introSlideCount - 1) {
                await this.skipIntro();
                return;
            }
            this.goToSlide(this.activeIndex + 1);
        },

        async skipIntro(): Promise<void> {
            this.introSkipped = true;
            await this.$nextTick();
            (this.$refs.signInHeading as HTMLElement).focus();
        },

        async showIntro(): Promise<void> {
            this.introSkipped = false;
            await this.$nextTick();
            this.swiper?.update();
            this.goToSlide(0);
            (this.$refs.introProgress as HTMLElement).focus();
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
.intro-shell {
    min-height: 100%;
    max-width: 42rem;
    margin-inline: auto;
    padding: var(--ion-padding);
    padding-top: calc(var(--ion-padding) + var(--ion-safe-area-top, 0px));
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.intro-panel {
    width: 100%;
}

.intro-progress {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--ion-text-color-step-300);
}

.intro-skip,
.intro-navigation ion-button,
.intro-reopen {
    min-height: var(--touch-target);
}

.swiper {
    width: 100%;
}

.swiper-slide {
    display: flex;
    align-items: center;
    justify-content: center;
    height: auto;
    padding: var(--space-sm);
}

.intro-dot {
    display: grid;
    place-items: center;
    width: var(--touch-target);
    height: var(--touch-target);
    background: transparent;
    border-radius: var(--radius-pill);
}

.intro-dot span {
    display: block;
    width: var(--space-xs);
    height: var(--space-xs);
    background: var(--ion-text-color-step-400);
    border-radius: 50%;
}

.intro-dot[aria-current='step'] span {
    width: calc(var(--space-xs) * 2);
    background: var(--ion-color-primary);
    border-radius: var(--radius-pill);
}

.sign-in-footer {
    background: var(--ion-card-background);
    border-top: 1px solid var(--app-border-color);
    padding-bottom: var(--ion-safe-area-bottom, 0px);
}

/* Once onboarding is dismissed, use the whole screen for sign-in. The same
 * Google button stays mounted, so switching layouts never reloads its iframe. */
.sign-in-footer--standalone {
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    min-height: 0;
    overflow-y: auto;
    border-top: 0;
    background: var(--ion-background-color);
    padding-top: var(--ion-safe-area-top, 0px);
}

.sign-in-actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-sm);
    max-width: 42rem;
    margin-inline: auto;
    padding: var(--ion-padding);
}

.sign-in-actions h1 {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: var(--font-weight-semibold);
    text-align: center;
}

.sign-in-footer--standalone .sign-in-actions {
    width: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
    margin-block: auto;
    gap: var(--space-md);
}

.sign-in-footer--standalone .sign-in-actions h1 {
    max-width: 24rem;
    font-size: clamp(var(--text-xl), 5vw, var(--text-2xl));
    line-height: var(--leading-tight);
}

.sign-in-logo {
    display: block;
    width: 96px;
    height: 96px;
    object-fit: contain;
}

.sign-in-tagline {
    margin: 0 0 var(--space-sm);
    color: var(--ion-text-color-step-300);
    text-align: center;
}

.intro-reopen {
    background: transparent;
    border: 0;
    padding-inline: var(--space-sm);
    font-size: var(--text-sm);
    cursor: pointer;
}

/* Match both platform buttons in layout. Android inherits theme colours
 * from the app palette; the web iframe is configured through GIS. */
.google-sign-in-surface {
    width: min(100%, 288px);
    min-height: var(--touch-target);
}

.android-google-sign-in {
    --background: var(--app-surface-raised);
    --color: var(--ion-text-color);
    --border-color: var(--ion-text-color-step-450);
    --border-style: solid;
    --border-width: 1px;
    --border-radius: var(--radius-pill);
    --box-shadow: none;
    --padding-start: var(--space-sm);
    --padding-end: var(--space-sm);
    --background-focused-opacity: 0;
    --background-hover-opacity: 0.05;
    width: 100%;
    min-height: var(--touch-target);
    margin: 0;
    font-family: var(--font-family-base);
}

.android-google-sign-in::part(native):focus-visible {
    outline: 2px solid var(--ion-color-primary);
    outline-offset: 2px;
}

.google-sign-in-icon {
    width: var(--icon-md);
    height: var(--icon-md);
    object-fit: contain;
    margin-inline-end: var(--space-xs);
}

.google-play {
    width: 140px;
    max-width: 100%;
}

.link-container {
    max-width: 32rem;
    --color: var(--ion-text-color-step-300);
}
</style>
