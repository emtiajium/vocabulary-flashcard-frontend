import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import Route, { PublicRoute } from '@/domains/Route';
import NativeStorage from '@/utils/NativeStorage';
import { includes, map } from 'lodash';

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        name: Route.Root,
        redirect: '/home',
    },
    {
        path: '/home',
        name: Route.Home,
        component: () => import('@/views/kick-off/Home.vue'),
    },
    {
        path: '/sign-in',
        name: Route.SignIn,
        component: () => import('@/views/kick-off/SignIn.vue'),
    },
    {
        path: '/authenticated-home',
        name: Route.AuthenticatedHome,
        redirect: '/vocabularies',
    },
    {
        path: '/vocabularies',
        name: Route.Vocabularies,
        component: () => import('@/views/vocab-read/VocabularyList.vue'),
    },
    {
        path: '/vocabulary/create',
        name: Route.AddVocabulary,
        component: () => import('@/views/vocab-upsert/AddVocabulary.vue'),
    },
    {
        path: '/vocabulary/update/:id',
        name: Route.EditVocabulary,
        component: () => import('@/views/vocab-upsert/AddVocabulary.vue'),
    },
    {
        path: '/vocabulary/read/:id/:word/:disableInsertingIntoLeitnerBox',
        name: Route.DisplayVocabulary,
        component: () => import('@/views/vocab-read/VocabularyDetailsPage.vue'),
    },
    {
        path: '/linker-words/:word',
        name: Route.LinkerWord,
        component: () => import('@/views/vocab-read/LinkerWord.vue'),
    },
    {
        path: '/dictionary/:word',
        name: Route.Dictionary,
        component: () => import('@/views/vocab-read/DictionaryPage.vue'),
    },
    {
        path: '/cohort/read',
        name: Route.DisplayCohort,
        component: () => import('@/views/cohort/Cohort.vue'),
    },
    {
        path: '/leitner-systems',
        name: Route.LeitnerSystems,
        component: () => import('@/views/leitner-systems/LeitnerSystems.vue'),
    },
    {
        path: '/leitner-box/items/:box/:count',
        name: Route.LeitnerBoxItems,
        component: () => import('@/views/leitner-systems/LeitnerBoxItems.vue'),
    },
    {
        path: '/guessing-game',
        name: Route.GuessingGame,
        component: () => import('@/views/vocab-read/GuessingGame.vue'),
    },
    {
        path: '/privacy-policy',
        name: Route.PrivacyPolicy,
        component: () => import('@/views/privacy-policy/PrivacyPolicy.vue'),
    },
    {
        path: '/goodbye',
        name: Route.Deletion,
        component: () => import('@/views/kick-the-bucket/Deletion.vue'),
    },
];

const router = createRouter({
    history: createWebHistory(process.env.BASE_URL),
    routes,
});

router.beforeEach(async (to, from): Promise<true | string> => {
    const isValidRoute = includes(map(routes, 'name'), to.name);
    const isPublicRoute = includes(Object.values(PublicRoute), to.name);
    const isAuthenticated = await NativeStorage.isAuthenticated();
    if (isPublicRoute) {
        return true;
    }
    if (!isValidRoute || (!isAuthenticated && to.name !== Route.SignIn)) {
        return '/sign-in';
    }
    if (isAuthenticated && !includes([Route.AddVocabulary, Route.EditVocabulary], from.name)) {
        // do not need to wait for the response
        NativeStorage.setShouldReloadVocabularies(false).finally();
    }
    return true;
});

export default router;
