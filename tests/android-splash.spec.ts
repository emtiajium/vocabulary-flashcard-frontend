import { readFileSync } from 'fs';
import { join } from 'path';

const resources = join(process.cwd(), 'android-replacer/app/src/main/res');
const readResource = (path: string): string => readFileSync(join(resources, path), 'utf8');

describe('Android Firecracker Bloom', () => {
    it('uses the existing Ionic background colours in both system themes', () => {
        const palette = readFileSync(join(process.cwd(), 'src/styles/color-variables.css'), 'utf8');
        const background = (theme: string): string | undefined =>
            palette.match(new RegExp(`body\\.${theme}\\s*\\{[\\s\\S]*?--ion-background-color: (#[a-f0-9]+)`, 'i'))?.[1];

        expect(readResource('values/splash.xml')).toContain(`name="splash_background">${background('light')}`);
        expect(readResource('values-night/splash.xml')).toContain(`name="splash_background">${background('dark')}`);
    });

    it('uses a density-independent fallback and animates the same vector on Android 12+', () => {
        const theme = readResource('values/styles.xml');
        const vector = readResource('drawable/firecracker_flower.xml');
        const animation = readResource('drawable-v31/firecracker_bloom.xml');

        expect(theme).toContain('parent="Theme.SplashScreen"');
        expect(theme).toContain('name="windowSplashScreenAnimationDuration">600');
        expect(theme).toContain('name="postSplashScreenTheme">@style/AppTheme.NoActionBar');
        expect(readResource('values/splash.xml')).toContain('name="firecracker_bloom">@drawable/firecracker_flower');
        expect(vector).toContain('android:width="288dp" android:height="288dp"');
        expect(animation).toContain('android:drawable="@drawable/firecracker_flower"');

        const targets = Array.from(
            animation.matchAll(/android:name="([^"]+)" android:animation="@animator\/([^"]+)"/g),
        );
        expect(targets).toHaveLength(6);
        targets.forEach(([, group, animator]) => {
            expect(vector).toContain(`android:name="${group}"`);
            expect(readResource(`animator/${animator}.xml`)).toContain('android:duration="600"');
        });
    });

    it('copies the native resources into regenerated Android projects', () => {
        const script = readFileSync(join(process.cwd(), 'replace-generated-android-files.sh'), 'utf8');
        ['drawable', 'drawable-v31', 'animator', 'values-night', 'values/splash.xml'].forEach((resource) => {
            expect(script).toContain(`android-replacer/app/src/main/res/${resource}`);
        });
    });
});
