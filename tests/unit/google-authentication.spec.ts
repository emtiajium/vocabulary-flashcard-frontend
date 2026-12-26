/**
 * @jest-environment jsdom
 */
/// <reference types="google.accounts" />
import GoogleAuthentication from '@/utils/GoogleAuthentication';
import { isModeDark } from '@/utils/dark-mode';

jest.mock('@capgo/capacitor-social-login', () => ({ SocialLogin: { initialize: jest.fn(), login: jest.fn() } }));
jest.mock('@/utils/Platform', () => ({ __esModule: true, default: { isAndroid: jest.fn() } }));
jest.mock('@/utils/dark-mode', () => ({ isModeDark: jest.fn() }));

const identity = {
    initialize: jest.fn(),
    renderButton: jest.fn(),
    prompt: jest.fn(),
};
const callback = jest.fn().mockResolvedValue(undefined);

describe('Google sign-in button configuration', () => {
    beforeAll(() => {
        Object.defineProperty(window, 'google', {
            configurable: true,
            value: { accounts: { id: identity } },
        });
    });

    afterAll(() => {
        Reflect.deleteProperty(window, 'google');
    });

    it('uses the official wide, light pill button and retains the consent callback', async () => {
        const element = document.createElement('div');
        Object.defineProperty(element, 'clientWidth', { value: 288 });
        (isModeDark as jest.Mock).mockReturnValue(false);

        await GoogleAuthentication.loadWebButton(element, callback);

        expect(identity.renderButton).toHaveBeenCalledWith(
            element,
            expect.objectContaining({
                type: 'standard',
                size: 'large',
                shape: 'pill',
                width: 288,
                theme: 'outline',
                text: 'continue_with',
            }),
        );
        expect(identity.prompt).toHaveBeenCalledTimes(1);
        const config = identity.initialize.mock.calls[0][0];
        await config.callback({ credential: 'test-token' });
        expect(callback).toHaveBeenCalledWith('test-token');
    });

    it('uses the available width on a narrow screen and the dark Google theme', async () => {
        const element = document.createElement('div');
        Object.defineProperty(element, 'clientWidth', { value: 240 });
        (isModeDark as jest.Mock).mockReturnValue(true);

        await GoogleAuthentication.loadWebButton(element, callback);

        expect(identity.renderButton).toHaveBeenCalledWith(
            element,
            expect.objectContaining({ shape: 'pill', width: 240, theme: 'filled_black' }),
        );
    });

    it('lets Google size the button if the surface is not measurable yet', async () => {
        const element = document.createElement('div');

        await GoogleAuthentication.loadWebButton(element, callback);

        expect(identity.renderButton.mock.calls[0][1]).not.toHaveProperty('width');
    });
});
