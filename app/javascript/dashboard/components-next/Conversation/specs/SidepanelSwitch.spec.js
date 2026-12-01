import { shallowMount } from '@vue/test-utils';
import SidepanelSwitch from '../SidepanelSwitch.vue';
import { useConversationSearch } from 'dashboard/composables/useConversationSearch';

const { updateUISettings, keyboard, settings } = vi.hoisted(() => ({
  updateUISettings: vi.fn(),
  keyboard: { events: null },
  settings: { value: {} },
}));

vi.mock('dashboard/composables/useUISettings', () => ({
  useUISettings: () => ({ uiSettings: settings, updateUISettings }),
}));
vi.mock('dashboard/composables/store', () => ({
  useMapGetter: () => ({ value: () => false }),
}));
vi.mock('dashboard/composables/useKeyboardEvents', () => ({
  useKeyboardEvents: events => {
    keyboard.events = events;
  },
}));

const pressAltO = () => keyboard.events['Alt+KeyO'].action();

// Fork Valcenter: a busca na conversa ocupa o lugar do painel do contato.
describe('SidepanelSwitch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    settings.value = { is_contact_sidebar_open: true };
    shallowMount(SidepanelSwitch, { global: { mocks: { $t: key => key } } });
  });

  it('Alt+O brings the contact panel back when the search is covering it', () => {
    const { open, isOpen } = useConversationSearch();
    open();

    pressAltO();

    expect(isOpen.value).toBe(false);
    expect(updateUISettings).toHaveBeenCalledWith({
      is_contact_sidebar_open: true,
      is_copilot_panel_open: false,
    });
  });

  it('Alt+O still hides the contact panel when there is no search open', () => {
    useConversationSearch().close();

    pressAltO();

    expect(updateUISettings).toHaveBeenCalledWith({
      is_contact_sidebar_open: false,
      is_copilot_panel_open: false,
    });
  });
});
