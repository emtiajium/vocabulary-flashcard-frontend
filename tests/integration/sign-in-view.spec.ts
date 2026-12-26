/**
 * @jest-environment jsdom
 */
import { flushPromises, mount, VueWrapper } from '@vue/test-utils';
import SignIn from '@/views/kick-off/SignIn.vue';
import GoogleAuthentication from '@/utils/GoogleAuthentication';
import Platform from '@/utils/Platform';
import Alert from '@/utils/Alert';
import Swiper from 'swiper';

jest.mock('@ionic/vue', () => {
    const { defineComponent: define } = jest.requireActual('vue');
    const IonStub = define({ template: '<div><slot /></div>' });

    return {
        IonPage: IonStub,
        IonContent: IonStub,
        IonFooter: IonStub,
        IonCardSubtitle: IonStub,
        IonButton: define({ template: '<button type="button"><slot /></button>' }),
        useBackButton: jest.fn(),
    };
});

jest.mock('swiper', () => ({
    __esModule: true,
    default: jest
        .fn()
        .mockImplementation(
            (_element: HTMLElement, options: { on: { slideChange: (swiper: { activeIndex: number }) => void } }) => {
                const swiper = {
                    activeIndex: 0,
                    slideTo: jest.fn((index: number): void => {
                        swiper.activeIndex = index;
                        options.on.slideChange(swiper);
                    }),
                    update: jest.fn(),
                    destroy: jest.fn(),
                };
                return swiper;
            },
        ),
}));

jest.mock('@/views/kick-off/Intro.vue', () => ({ __esModule: true, default: { template: '<div />' } }));
jest.mock('@capacitor/app', () => ({ App: { exitApp: jest.fn() } }));
jest.mock('@/utils/GoogleAuthentication', () => ({
    __esModule: true,
    default: { loadWebButton: jest.fn(), androidSignIn: jest.fn(), signOut: jest.fn() },
}));
jest.mock('@/utils/Platform', () => ({ __esModule: true, default: { isAndroid: jest.fn() } }));
jest.mock('@/utils/NativeStorage', () => ({
    __esModule: true,
    default: { getGoodBye: jest.fn().mockResolvedValue(undefined), setIsAuthenticated: jest.fn() },
}));
jest.mock('@/utils/HttpHandler', () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock('@/utils/Alert', () => ({ __esModule: true, default: { presentConfirm: jest.fn() } }));
jest.mock('@/utils/Toast', () => ({ __esModule: true, default: { present: jest.fn() } }));

interface SignInVm {
    swiper: { slideTo(index: number): void };
}

const wrappers: VueWrapper[] = [];

const mountView = async (isAndroid = true): Promise<VueWrapper> => {
    (Platform.isAndroid as jest.Mock).mockResolvedValue(isAndroid);
    const wrapper = mount(SignIn, {
        attachTo: document.body,
        global: { renderStubDefaultSlot: true, stubs: { RouterLink: true } },
    });
    wrappers.push(wrapper);
    // Ionic normally calls this lifecycle hook when the page becomes visible.
    await (SignIn as unknown as { ionViewDidEnter(): Promise<void> }).ionViewDidEnter.call(wrapper.vm);
    await flushPromises();
    return wrapper;
};

describe('Sign-in onboarding', () => {
    afterEach(() => {
        while (wrappers.length) {
            wrappers.pop()?.unmount();
        }
    });

    it.each([
        ['320ms', false, 320],
        ['0.32s', false, 320],
        ['320ms', true, 0],
    ])('uses the theme spacing and motion tokens (%s, reduced motion: %s)', async (duration, reducedMotion, speed) => {
        const { style } = document.documentElement;
        style.setProperty('--space-sm', '12px');
        style.setProperty('--duration-slow', duration);
        const originalMatchMedia = window.matchMedia;
        window.matchMedia = jest.fn().mockReturnValue({ matches: reducedMotion });
        try {
            await mountView();

            expect(Swiper).toHaveBeenCalledWith(
                expect.any(HTMLElement),
                expect.objectContaining({ spaceBetween: 12, speed }),
            );
        } finally {
            style.removeProperty('--space-sm');
            style.removeProperty('--duration-slow');
            window.matchMedia = originalMatchMedia;
        }
    });

    it('shows four intro slides and offers Android sign-in immediately, outside Swiper', async () => {
        const wrapper = await mountView();

        expect(wrapper.findAll('.swiper-slide')).toHaveLength(4);
        expect(wrapper.get('.sign-in-actions .android-google-sign-in').isVisible()).toBe(true);
        expect(wrapper.find('.swiper .android-google-sign-in').exists()).toBe(false);

        await wrapper.get('.android-google-sign-in').trigger('click');
        await flushPromises();
        expect(Alert.presentConfirm).toHaveBeenCalledTimes(1);
    });

    it('renders the web Google button outside the slides from the start', async () => {
        const wrapper = await mountView(false);
        const googleButton = wrapper.get('.sign-in-actions #google-sign-in');

        expect(googleButton.isVisible()).toBe(true);
        expect(wrapper.find('.swiper #google-sign-in').exists()).toBe(false);
        expect(GoogleAuthentication.loadWebButton).toHaveBeenCalledWith(googleButton.element, expect.any(Function));

        await wrapper.get('.intro-skip').trigger('click');
        await flushPromises();
        expect(wrapper.get('#google-sign-in').element).toBe(googleButton.element);
        expect(googleButton.isVisible()).toBe(true);

        expect(wrapper.get('button.intro-reopen.link-action').text()).toBe('Learn how it works');
        await wrapper.get('.intro-reopen').trigger('click');
        await flushPromises();
        expect(wrapper.get('#google-sign-in').element).toBe(googleButton.element);
        expect(GoogleAuthentication.loadWebButton).toHaveBeenCalledTimes(1);
    });

    it('shows a dedicated sign-in screen on skip and reopens onboarding without starting authentication', async () => {
        const wrapper = await mountView();

        expect(wrapper.find('.intro-reopen').exists()).toBe(false);
        expect(wrapper.find('.sign-in-logo').exists()).toBe(false);

        await wrapper.get('.intro-skip').trigger('click');
        await flushPromises();

        expect(wrapper.get('#sign-in').isVisible()).toBe(false);
        expect(wrapper.get('.sign-in-footer').classes()).toContain('sign-in-footer--standalone');
        expect(wrapper.get('.sign-in-logo').isVisible()).toBe(true);
        expect(wrapper.get('#sign-in-heading').text()).toBe('Firecracker Vocabulary Flashcards');
        expect(wrapper.get('.android-google-sign-in').isVisible()).toBe(true);
        expect(document.activeElement).toBe(wrapper.get('#sign-in-heading').element);
        expect(Alert.presentConfirm).not.toHaveBeenCalled();

        expect(wrapper.get('button.intro-reopen.link-action').text()).toBe('Learn how it works');
        await wrapper.get('.intro-reopen').trigger('click');
        await flushPromises();

        expect(wrapper.get('.intro-panel').isVisible()).toBe(true);
        expect(wrapper.get('.sign-in-footer').classes()).not.toContain('sign-in-footer--standalone');
        expect(wrapper.find('.sign-in-logo').exists()).toBe(false);
        expect(wrapper.find('.intro-reopen').exists()).toBe(false);
        expect(wrapper.get('.intro-progress').text()).toBe('1 of 4');
    });

    it('keeps progress and accessible pagination in sync with buttons and swipes', async () => {
        const wrapper = await mountView();
        const [back, next] = wrapper.findAll('.intro-navigation button');

        expect(back.attributes('fill')).toBe('clear');
        expect(next.attributes('fill')).toBe('outline');
        expect(wrapper.get('.intro-skip').attributes('fill')).toBe('clear');
        expect(wrapper.get('.android-google-sign-in').attributes('fill')).toBe('solid');
        expect(wrapper.get('.android-google-sign-in').attributes('shape')).toBe('round');
        expect(wrapper.get('.google-sign-in-icon').attributes('src')).toBe('/assets/icon/google-g.png');
        expect(back.attributes('disabled')).toBeDefined();
        await next.trigger('click');
        expect(wrapper.get('.intro-progress').text()).toBe('2 of 4');

        await back.trigger('click');
        expect(wrapper.get('.intro-progress').text()).toBe('1 of 4');

        await wrapper.get('button[aria-label="Go to introduction slide 3"]').trigger('click');
        expect(wrapper.get('.intro-progress').text()).toBe('3 of 4');

        (wrapper.vm as unknown as SignInVm).swiper.slideTo(3);
        await wrapper.vm.$nextTick();
        expect(wrapper.get('[aria-current="step"]').attributes('aria-label')).toBe('Go to introduction slide 4');
        expect(next.text()).toBe('Done');
        expect(next.attributes('fill')).toBe('outline');

        await next.trigger('click');
        await flushPromises();

        expect(wrapper.get('.intro-panel').isVisible()).toBe(false);
        expect(wrapper.get('.sign-in-footer').classes()).toContain('sign-in-footer--standalone');
        expect(wrapper.get('.android-google-sign-in').isVisible()).toBe(true);
        expect(Alert.presentConfirm).not.toHaveBeenCalled();
    });
});
