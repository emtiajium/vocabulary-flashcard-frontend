[![CI](https://github.com/emtiajium/vocabulary-flashcard-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/emtiajium/vocabulary-flashcard-frontend/actions/workflows/ci.yml)

# What is this repository for?

<https://firecrackervocabulary.com>

<https://play.google.com/store/apps/details?id=com.emtiajium.firecracker.collaborative.vocab.practice>

# How to Run

###### Prerequisites

➜ Install Node 26 LTS using [nvm](https://github.com/nvm-sh/nvm)

➜ <https://github.com/emtiajium/vocabulary-flashcard-backend>

➜ Add Firebase to the Android project

> [OAuth 2.0 Client ID: Web client (auto created by Google Service)](https://console.cloud.google.com/)

> [Add test users](https://console.cloud.google.com/apis/credentials/consent)

➜ Enable Google Sign-In in the Firebase console and add SHA1 and/or SHA256 fingerprint in the Firebase console

> `keytool -list -alias androiddebugkey -keystore ~/.android/debug.keystore -v`
>
> > set `android` as the password when `Enter keystore password` prompt appears

###### Clone the repo and install all dependencies

➜ `git clone git@github.com:emtiajium/vocabulary-flashcard-frontend.git`

➜ `cd vocabulary-flashcard-frontend`

➜ `npm install`

###### Create and edit your configuration

➜ `npm run create:config`

➜ `npm run create:capacitor.config`

###### Start the development environment

➜ `npm run serve`

###### Run the web app on browser

➜ <https://localhost:8090/>

> Import certificate authority (`cert/CA/CA.pem`) by hitting <chrome://settings/certificates> to resolve `Your connection to this site is not secure`

###### Run the app natively on Android

➜ Read [these](https://reactnative.dev/docs/running-on-device) and `Enable Debugging over USB`, `Plug in your device via USB`, `Connect to the development server`

➜ Add `google-services.json` at `./android-replacer/app`

➜ `npm run android-pre-bundle:local`

➜ Open the project (`/android`) in Android Studio

➜ Sync project with Gradle files

➜ Run the app

## Assets generator

➜ Square + Round (Launcher icon): Visit [here](https://icon.kitchen/)

➜ Foreground (Launcher icon): Visit [here](https://easyappicon.com/)

➜ Splash screen: Firecracker Bloom uses the native Android SplashScreen API with the existing flower artwork, a 600 ms animated vector on Android 12+, and a static vector on Android 7–11. The native light/dark backgrounds match the Ionic theme. All resources are in `android-replacer/app/src/main/res`.

> Test cold launches from the launcher on a phone, 7-inch and 10-inch tablet (both orientations and system themes), plus Android 7–11 compatibility and disabled system animations. The app dismisses the splash when Vue mounts, or after a three-second safety timeout; the existing startup skeleton handles subsequent loading.

➜ Play store screenshots: automated — see [Play Store screenshots (automated)](#play-store-screenshots-automated)

➜ Play store banner/Website thumbnail: Visit [here](https://www.canva.com/)

➜ Favicon: Visit [here](https://realfavicongenerator.net/)

## Deploy the web app to the Google Firebase Hosting

➜ Install [Firebase CLI](https://firebase.google.com/docs/cli)

➜ Set configs (`config.json`, `capacitor.config.json`) for the production

➜ `npm run deploy:firebase`

## Publish the app to the Google Play Store

➜ Watch [it](https://youtu.be/5GHT4QtotE4) to have the idea of publishing the app

➜ Set configs for the production

➜ Check and double-check the configurations

➜ Ensure the existence of `google-services.json` at `./android-replacer/app`

➜ Set application version information (`versionCode`, `versionName`) at `./android-replacer/app/build.gradle`

➜ `npm run android-pre-bundle`

➜ Generate the signed app bundle

> [App Bundles: Everything to know about Play App Signing](https://youtu.be/odv_1fxt9BI)

> Keep the generated Keystore and the passwords in a secret place. Don't lose it, never, ever!

➜ Add fingerprint in the Firebase console

> `keytool -list -alias <an-alias> -keystore <keystore-path/keystore-name>.keystore -v`

➜ Navigate to the [OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent) and publish the app

➜ Do an internal testing

> [App Bundles: Testing bundles with bundle tool and the Play Console](https://youtu.be/vAEAZPU7w-I)

➜ Publish the app on Google Play Store!

## Play Store screenshots (automated)

The store screenshots are generated from the real app UI. No Canva, no manual
capture. One command captures the app and composes the branded images for every
supported device type.

### Device types & dimensions

Dimensions follow Google Play's
[screenshot requirements](https://support.google.com/googleplay/android-developer/answer/9866151):

-   **General:** JPEG or **24-bit PNG (no alpha)**; smallest side ≥ 320px, largest side
    ≤ 3840px, and the largest side no more than twice the smallest.
-   **Large screens (7-inch & 10-inch tablets, Chromebooks):** minimum 4 screenshots
    (up to 8), **1,080–7,680px**, **9:16 portrait** (16:9 landscape).

> Note: Google advises large-screen screenshots to avoid text that isn't part of the
> app experience, because it can be cropped on Play homepages. The pipeline still adds
> the headline to tablet images. Drop it from `screens.json` if you'd
> rather follow that guidance strictly.

The pipeline produces, for each device type:

| Device type    | Output size (portrait, 9:16) | Capture viewport | Layout                |
| -------------- | ---------------------------- | ---------------- | --------------------- |
| Phone          | 1080 × 1920                  | 390 × 844        | headline + screenshot |
| 7-inch tablet  | 1440 × 2560                  | 810 × 1440       | headline + screenshot |
| 10-inch tablet | 2160 × 3840                  | 900 × 1600       | headline + screenshot |

### Run it locally

```bash
# 1. Install dependency
npm i -g playwright

# 2. Start the app in screenshot mode (one terminal)
npm run store:serve

# 3. Capture + render (another terminal)
npm run store:images
```

The finished images land in `play-store/rendered/<device-type>/`.

> Turn the running app off before you run `npm run store:serve`. Both use port 8090, and
> if it is already taken the dev server quietly moves to the next free port while the
> capture keeps asking for 8090 — so every screen fails on a selector, as if the capture
> script were broken. Stop the app you have running first.

## Change Log

-   `11.0.6`: Introduced Firecracker Bloom, a native Android splash screen with a blooming flower animation, automatic light/dark backgrounds, smooth startup transitions, adaptive phone/tablet sizing, and a static fallback on Android 7–11. Improved the onboarding retention animation with active progress markers and consistent flashcard spacing. Added TypeScript checking to CI.
-   `11.0.5`: Improved onboarding with optional, accessible introduction slides, a dedicated sign-in screen after skipping or completing the introduction, and a consistent Google sign-in experience across Android and web. Updated the styling to reuse the existing light/dark theme, design tokens, and link conventions.
-   `11.0.4`: Upgraded Node.js to 26.15.1 LTS to fix CVE-2026-143945 in `JSON.parse()`.
-   `11.0.3`: Fixed Android dark mode on cold launch by detecting the system theme before rendering the app.
-   `11.0.2`: Upgraded the Android build to AGP 9.0.1 and Gradle 9.1.0, removed the legacy ProGuard and unused repository warnings, and improved Android theme switching through the Capacitor bridge.
-   `11.0.1`: Reduced the web bundle, simplified Android Google sign-in, and enabled R8 and resource shrinking for Android releases.
-   `11.0.0` Upgrades to Ionic 9, Vue 3.5, and Vue Router 5.
-   `10.0.2`: Subtle transitions between vocabulary and definition editors
-   `10.0.1`: Startup skeleton
-   `10.0.0`: Skeleton across app replacing basic spinner
-   `9.0.2`: Uninstalled @capacitor/status-bar
-   `9.0.1`: Refresh token for Android too
-   `9.0.0`: Refresh token
-   `8.0.3`: Upgraded Node to 26.13.1
-   `8.0.2`: Upgraded Node to 22.23.5 (security release)
-   `8.0.1`: Fixed: Google Sign-In button now supports dark mode without displaying an unwanted white background.
-   `8.0.0`: Introduced Lottie animations across the app, including onboarding, flashcards, spaced repetition, learning progress, empty states, and game feedback. Refreshed the onboarding experience, improved visual consistency across light and dark themes, and added automated tests for Lottie assets.
-   `7.0.1`: Upgraded Node to 22.23.4 (security release)
-   `7.0.0`: Play Store screenshots automation
-   `6.0.3`: Upgraded `class-validator` and `class-transformer`, removed `iterare` + Integration tests for the upsert flows
-   `6.0.2`: Fixed vocab edit bug
-   `6.0.1`: Fixed reset button's UI issue
-   `6.0.0`: UI improvement + Targeting API level 36 + Min SDK Version to 24
-   `5.0.1`: Improved error messages
-   `5.0.0`: Capacitor@8 + Node@22
-   `4.0.2`: Targeting Android 15 (API level 35)
-   `4.0.1`: Added delay to avoid error relating Google auth pop-up
-   `4.0.0`: Ionic@8 + Node@18 + Capacitor@6
-   `3.0.1`: A bit of UI changes related to the guessing game
-   `3.0.0`: Guessing the word game + Redesigned landing page
-   `2.1.0`: Enabled eslint rule `vuejs-accessibility/click-events-have-key-events`
-   `2.0.0`: Upgraded Ionic@6
-   `1.37.0`: Updated app to target Android 13 (API level 33)
-   `0.36.1`: Fixed UI issues related to the last release
-   `0.36.0`: Implemented [Google Play’s app account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
-   `0.35.0`: Fixed the bug of always showing spinner just beneath the header in the cohort page
-   `0.34.0`: Increased the spinner dimension + Fixed the bug of vanishing search keyword after setting the vocab preference
-   `0.33.0`: Prevented showing error icon when the count API failed to fetch box items' number
-   `0.32.1`: Fixed padding issue due to the last version
-   `0.32.0`: Notified users about other flashcards that are supposed to have appeared in future
-   `0.31.0`: New filtering preference to filter flashcard in the home screen
-   `0.30.0`: Removed forward, backward icon from last, first box list respectively + Fixed vocab settings, minified leitner item UI issues + Logout notification
-   `0.29.0`: Improved the vocab upsert validation related error messages
-   `0.28.0`: Changed vocab upsert's tips UI + increased profile pic's width
-   `0.27.1`: Added info on modifying a cohort using email + Changed dark mode colors
-   `0.27.0`: Added info on creating a cohort using email
-   `0.26.5`: UI: iOS style toggle
-   `0.26.4`: UI: Fixed the margin issue
-   `0.26.3`: UI: Padding/margin variables
-   `0.26.2`: More UI changes, e.g., fixed the padding/margin issues in the vocab upsert page
-   `0.26.1`: More UI changes, e.g., local caching of few material icons
-   `0.26.0`: More UI changes: Improved add vocab UI + Displayed critical error thrown by the server
-   `0.25.0`: Linker words page + Changed the UI to show the total no. of vocab
-   `0.24.6`: UI changes: Reduced the card width for bigger screen
-   `0.24.5`: UI changes: Changed the card color
-   `0.24.4`: Continuation of `0.24.3`
-   `0.24.3`: More UI changes: improved add vocab UI
-   `0.24.2`: Fixed the bug of `0.24.1` in which not all menus were showing when the device's height is too small
-   `0.24.1`: More UI changes: improved menu styling
-   `0.24.0`: A bit of UI changes e.g., changed the background color for the light mode
-   `0.23.0`: Material design UI for the iOS too
-   `0.22.0`: Improved the messages that appear in the leitner item components
-   `0.21.0`: Upgraded Capacitor from 3 to 4 to resolve `Starting in November 2022, app updates must target API level 31 or above and adjust for behavioral changes in Android 12`
-   `0.20.3`: Backward compatibility for fetching token
-   `0.20.2`: Migrated to the new Google Identity Services library + Sent platform info as the header
-   `0.20.1`: Reverted the last changes
-   `0.20.0`: Made API request with non-expired token
-   `0.19.0`: Fixed the toggling theme issue for the Android (native) app
-   `0.18.0`: Notified users if a vocabulary already exists
-   `0.17.0`: Displayed `Get it on Google Play` button for the web users
-   `0.16.6`: Added buttons' `area-label` to improve the accessibility
-   `0.16.5`: Changed the color of `<ion-card-title />` and `<ion-card-subtitle />`
-   `0.16.4`: Fixed more color contrast issue
-   `0.16.3`: Applied changes as much as possible, which are suggested by the Lighthouse, esp., the color contrast issue
-   `0.16.2`: Fixed the bug, which is related to filtering vocab without definition
-   `0.16.1`: Changed the icon of the "My Flashcards" menu
-   `0.16.0`: Handled deprecated method `MediaQueryList.addListener()`
-   `0.15.0`: Renamed the app
-   `0.14.0`: Fixed few minor bugs
-   `0.13.0`: Fixed the bug related to the version `0.11.1`
-   `0.12.0`: CI pipeline with GitHub actions
-   `0.11.2`: Fixed typos
-   `0.11.1`: Local persistence of the searching/filtering settings
-   `0.11.0`: Advanced searching/filtering
-   `0.10.4`: More UI/UX improvement (notes' container having images)
-   `0.10.3`: More UI/UX improvement + Upgraded FontAwesome to version 6!
-   `0.10.2`: More UI/UX improvement
-   `0.10.1`: Set minSdkVersion from `23` to `21` as `android:usesCleartextTraffic="true"` has been removed and introduced HTTPS for the localhost too
-   `0.10.0`: HTTPS for the localhost
-   `0.9.2`: [Executed `npx browserslist@latest --update-db`](https://github.com/browserslist/browserslist#browsers-data-updating)
-   `0.9.1`: Added maskable icons at the manifest (Basically added `"purpose": "any maskable"`)
-   `0.9.0`: Smart user can now embed HTML at the notes/generic notes V1 (Without supporting Rich Text Editor)
-   `0.8.4`: UI/UX improvement: V13
-   `0.8.3`: UI/UX improvement: V12
-   `0.8.2`: UI/UX improvement: V11 (Special changes: Dedicated color for each Leitner box)
-   `0.8.1`: UI/UX improvement: V10 (Special changes: Removed box-shadow from the header, and the card)
-   `0.8.0`: Added tips icon within the add vocab page
-   `0.7.6`: Detected theme changes using `MutationObserver`
-   `0.7.5`: UI/UX improvement: V9
-   `0.7.4`: UI/UX improvement: V8 + Changed status-bar's color + Favicon + PWA + Fixed minor bugs
-   `0.7.3`: UI/UX improvement: V7 + Introduced back icon for the add/edit vocab/definition page
-   `0.7.2`: UI/UX improvement: V6
-   `0.7.1`: UI/UX improvement V5 + Used Ionic framework provided `debounce`
-   `0.7.0`: Thumbnail using `<meta />` (Open Graph protocol)
-   `0.6.4`: UI/UX improvement: V4
-   `0.6.3`: UI/UX improvement: V3
-   `0.6.2`: UI/UX improvement: V2
-   `0.6.1`: UI/UX improvement
-   `0.6.0`: Introduced back icon (backward to the previous route)
-   `0.5.1`: Fixed left-right margin issue of add/edit vocab/definition
-   `0.5.0`: Improved UI for the web app + Get it on Google Play
-   `0.4.1`: Dark mode for the guest also
-   `0.4.0`: Privacy policy + Landing page + HTTPS
-   `0.3.7`: Renamed leitner system to flashcards (header, menu option, message)
-   `0.3.6`: Changed the helping message of the generic notes
-   `0.3.5`: Fixed the bug of displaying multiple identical items while searching by applying debouncing
-   `0.3.4`: Fixed bugs + Changed the toast's color to paris green
-   `0.3.3`: Version `0.3.2` prevented reloading of vocab list after adding a new one. Fixed!
-   `0.3.2`: Fixed vocab CU related bugs + improved vocab ordering preference icon's UI
-   `0.3.1`: Prevented refreshing leitner items every time an item has been moved
-   `0.3.0`: User preference for the vocab ordering
-   `0.2.6`: Disabled all types of save button before receiving the response from the server + Other minor changes
-   `0.2.5`: Fixed leitner box existence bug within the minified card after update + Minor UI change for the box item
-   `0.2.4`: Leitner Box insertion time
-   `0.2.3`: No reloading after update + Box insertion from the vocab list page
-   `0.2.2`: Fixed bug (move backward button was being disabled all time) + Fixed button alignment
-   `0.2.1`: Fixed bug related to Leitner system
-   `0.2.0`: Leitner systems
-   `0.1.14`: Functionality for toggling dark mode + A bit of UI changes
-   `0.1.13`: Newer version available alert + Used Ionic lifecycle hooks
-   `0.1.12`: Linker words view in dictionaries + Refreshing functionality in vocabulary list page
-   `0.1.11`: Edit button at the vocabulary details page + Fixed copy-paste issue
-   `0.1.10`: Identical spinner for the whole app
-   `0.1.9`: Generic placeholder for the input fields + Changed icon for the network error
-   `0.1.8`: Dark mode
-   `0.1.7`: (Android) Hardware back-button bug fixation
-   `0.1.6`: Confirmation before navigating back + Auto capitalization for the input fields
-   `0.1.5`: Instruction to publish + Last minute fixation for the release
-   `0.1.4`: Vocabulary searching functionality
-   `0.1.3`: Network error notification
-   `0.1.2`: Authentication using JWT + Functionality to populate a new app user with few vocabularies
-   `0.1.1`: Cohort + Menubar + Sign out
-   `0.1.0`: User creation with Google authentication + Basic vocabulary functionalities

## Android Release Log

-   `121`: `11.0.3`
-   `120`: `11.0.2`
-   `119`: `11.0.1`
-   `118`: `10.0.2`
-   `117`: `10.0.1`
-   `116`: `10.0.0`
-   `115`: `9.0.2`
-   `114`: `9.0.1`
-   `113`: `8.0.0`
-   `112`: `6.0.2`
-   `111`: `6.0.1`
-   `110`: `6.0.0`
-   `109`: `6.0.0`
-   `108`: `5.0.1`
-   `107`: `5.0.1`
-   `106`: `5.0.0`
-   `105`: `4.0.2`
-   `104`: `4.0.0`
-   `103`: `3.0.1`
-   `102`: `3.0.0`
-   `101`: `2.1.0`
-   `100`: `2.0.0`
-   `99`: `1.37.0`
-   `98`: `0.36.1`
-   `97`: `0.36.0`
-   `96`: `0.35.0`
-   `95`: `0.34.0`
-   `94`: `0.33.0`
-   `93`: `0.32.1`
-   `92`: `0.32.0`
-   `91`: `0.31.0`
-   `90`: `0.30.0`
-   `89`: `0.29.0`
-   `88`: `0.28.0`
-   `87`: `0.27.1`
-   `86`: `0.27.0`
-   `85`: `0.26.5`
-   `84`: `0.26.4`
-   `83`: `0.26.3`
-   `82`: `0.26.2`
-   `81`: `0.26.1`
-   `80`: `0.26.0`
-   `79`: `0.25.0`
-   `78`: `0.24.6`
-   `77`: `0.24.5`
-   `76`: `0.24.4`
-   `75`: `0.24.3`
-   `74`: `0.24.2`
-   `73`: `0.24.1`
-   `72`: `0.24.0`
-   `71`: `0.22.0`
-   `70`: `0.21.0`
-   `69`: `0.20.3`
-   `68`: `0.20.2`
-   `67`: from `38a1d7fb95ce63ecfafba3a60d7423b6b865b895` to `a6e0a82ee5bbbb0dba71f29e468d98c1f810c4cb`
-   `66`: `0.20.1`
-   `65`: `0.20.0`
-   `64`: `0.19.0`
-   `63`: `0.18.0`
-   `62`: `0.16.6`
-   `61`: `0.16.5`
-   `60`: `0.16.4`
-   `59`: `0.16.3`
-   `58`: `0.16.2`
-   `57`: `0.16.1`
-   `56`: `0.16.0`
-   `55`: `0.15.0`
-   `54`: `0.14.0`
-   `53`: `0.13.0`
-   `52`: `0.11.2`
-   `51`: `0.11.1`
-   `50`: `0.11.0`
-   `49`: `0.10.4`
-   `48`: `0.10.3`
-   `47`: `0.10.2`
-   `46`: `0.10.1`
-   `45`: `0.9.0`
-   `44`: `0.8.4`
-   `43`: `0.8.3`
-   `42`: `0.8.2` (Mistakenly missed `41`)
-   `40`: `0.8.1`
-   `39`: `0.7.6`
-   `38`: `0.7.5`
-   `37`: `0.7.4`
-   `36`: `0.7.3`
-   `35`: `0.7.2`
-   `34`: `0.7.1`
-   `33`: `0.6.4`
-   `32`: `0.6.3`
-   `31`: `0.6.2`
-   `30`: `0.6.1`
-   `29`: `0.6.0`
-   `28`: `0.5.1`
-   `27`: `0.5.0`
-   `26`: `0.4.1`
-   `25`: `0.4.0`
-   `24`: `0.3.7`
-   `23`: `0.3.6`
-   `22`: `0.3.5`
-   `21`: `0.3.4`
-   `20`: `0.3.3`
-   `19`: `0.3.2`
-   `18`: `0.3.1`
-   `17`: `0.3.0`
-   `16`: `0.2.6`
-   `15`: `0.2.5`
-   `14`: `0.2.4`
-   `13`: `0.2.3`
-   `12`: `0.2.2`
-   `11`: `0.2.1`
-   `10`: `0.2.0`
-   `9`: `0.1.14`
-   `8`: `0.1.13`
-   `7`: `0.1.12`
-   `6`: `0.1.11` (Same as the previous one because I forgot to change the local server)
-   `5`: `0.1.11`
-   `4`: `0.1.10`
-   `3`: `0.1.5`
-   `2`: Test release II
-   `1`: Test release I
