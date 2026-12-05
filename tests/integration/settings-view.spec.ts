/**
 * @jest-environment jsdom
 */
import { mount, VueWrapper } from '@vue/test-utils';
import Settings from '@/views/vocab-read/Settings.vue';

jest.mock('@ionic/vue', () => {
    const { defineComponent } = jest.requireActual('vue');
    const IonStub = defineComponent({ template: '<div><slot /><slot name="content" /></div>' });

    return {
        IonPopover: defineComponent({
            name: 'IonPopover',
            props: ['isOpen'],
            emits: ['didDismiss'],
            template: '<div><slot /></div>',
        }),
        IonItem: IonStub,
        IonRadioGroup: IonStub,
        IonRadio: IonStub,
        IonListHeader: IonStub,
        IonCardTitle: IonStub,
        IonCardSubtitle: IonStub,
        IonButton: IonStub,
        IonContent: IonStub,
        IonToggle: defineComponent({ name: 'IonToggle', emits: ['ionChange'], template: '<div><slot /></div>' }),
        IonAccordionGroup: IonStub,
        IonAccordion: IonStub,
    };
});

jest.mock('@fortawesome/vue-fontawesome', () => ({ FontAwesomeIcon: { template: '<i />' } }));

const callbacks = {
    onChangeSort: jest.fn(),
    onChangeFetchNotHavingDefinitionOnly: jest.fn(),
    onChangeFetchFlashcard: jest.fn(),
    onChangeSearchingCoverage: jest.fn(),
    closeSettingsPopover: jest.fn(),
    applySettings: jest.fn(),
};

function mountSettings(vocabularySearchCoverage: { word: boolean; meaning: boolean }): VueWrapper {
    return mount(Settings, {
        props: {
            isPopoverOpened: true,
            selectedSort: 'updatedAt_DESC',
            fetchNotHavingDefinitionOnly: false,
            fetchFlashcard: true,
            vocabularySearchCoverage,
            ...callbacks,
        },
    });
}

describe('Vocabulary settings', () => {
    it('saves the search preferences after Ionic dismisses the popover', async () => {
        const coverage = { word: true, meaning: false };
        const wrapper = mountSettings(coverage);
        const popover = wrapper.getComponent({ name: 'IonPopover' });
        wrapper.findAllComponents({ name: 'IonToggle' })[1].vm.$emit('ionChange', { detail: { checked: true } });

        await wrapper.get('.apply-button').trigger('click');

        expect(callbacks.closeSettingsPopover).toHaveBeenCalledTimes(1);
        expect(callbacks.applySettings).not.toHaveBeenCalled();
        expect(coverage.meaning).toBe(false);

        popover.vm.$emit('didDismiss');

        expect(callbacks.onChangeSearchingCoverage).toHaveBeenCalledWith({ word: true, meaning: true });
        expect(callbacks.applySettings).toHaveBeenCalledTimes(1);
    });

    it('discards draft changes when closed without Apply', async () => {
        const coverage = { word: true, meaning: false };
        const wrapper = mountSettings(coverage);
        const popover = wrapper.getComponent({ name: 'IonPopover' });
        wrapper.findAllComponents({ name: 'IonToggle' })[1].vm.$emit('ionChange', { detail: { checked: true } });

        await wrapper.get('[aria-label="Close settings"]').trigger('click');

        expect(callbacks.closeSettingsPopover).toHaveBeenCalledTimes(1);
        popover.vm.$emit('didDismiss');

        expect(callbacks.onChangeSearchingCoverage).not.toHaveBeenCalled();
        expect(callbacks.applySettings).not.toHaveBeenCalled();
        expect(coverage.meaning).toBe(false);
    });
});
