import { SocialLogin } from '@capgo/capacitor-social-login';
import Platform from '@/utils/Platform';
import { isModeDark } from '@/utils/dark-mode';
import Config from '../../config.json';

type GoogleIdentity = typeof google.accounts.id;
type OnConsentCallback = (idToken: string) => Promise<void>;

export default class GoogleAuthentication {
    private static webClient?: Promise<GoogleIdentity>;

    private static onConsentCallback: OnConsentCallback;

    static async loadWebButton(element: HTMLElement, callback: OnConsentCallback): Promise<void> {
        GoogleAuthentication.onConsentCallback = callback;
        if (!GoogleAuthentication.webClient) {
            GoogleAuthentication.webClient = GoogleAuthentication.loadWebClient().catch((error) => {
                GoogleAuthentication.webClient = undefined;
                throw error;
            });
        }
        const identity = await GoogleAuthentication.webClient;
        // The shared sign-in surface defines the width on both platforms.
        const width = element.clientWidth;
        identity.renderButton(element, {
            type: 'standard',
            size: 'large',
            shape: 'pill',
            ...(width > 0 ? { width } : {}),
            theme: isModeDark() ? 'filled_black' : 'outline',
            text: 'continue_with',
            logo_alignment: 'left',
        });
        identity.prompt();
    }

    static async androidSignIn(): Promise<string> {
        await SocialLogin.initialize({
            google: {
                webClientId: Config.google.webClientId,
                mode: 'online',
            },
        });
        const { result } = await SocialLogin.login<'google'>({
            provider: 'google',
            options: {
                scopes: ['email', 'profile'],
                forceRefreshToken: true,
            },
        });
        if (result.responseType !== 'online' || !result.idToken) {
            throw new Error('Google did not return an ID token');
        }
        return result.idToken;
    }

    static async signOut(): Promise<void> {
        if (await Platform.isAndroid()) {
            try {
                await SocialLogin.logout({ provider: 'google' });
            } catch {
                // Native Google session may already be closed.
            }
        } else {
            window.google?.accounts.id.disableAutoSelect();
        }
    }

    private static async loadWebClient(): Promise<GoogleIdentity> {
        if (!window.google?.accounts?.id) {
            await new Promise<void>((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://accounts.google.com/gsi/client';
                script.onload = (): void => resolve();
                script.onerror = (): void => {
                    script.remove();
                    reject(new Error('Google Identity Services could not be loaded'));
                };
                document.head.appendChild(script);
            });
        }
        const identity = window.google.accounts.id;
        identity.initialize({
            client_id: Config.google.webClientId,
            context: 'signin',
            ux_mode: 'popup',
            auto_select: false,
            callback: ({ credential }) => GoogleAuthentication.onConsentCallback(credential),
        });
        return identity;
    }
}
