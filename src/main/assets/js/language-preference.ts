const RADIO_SELECTOR = 'input[name="languagePreference"]';
const PANEL_SELECTOR = '#englishOnlyHintPanel';

const initLanguagePreferenceHint = (): void => {
  const panel = document.querySelector<HTMLElement>(PANEL_SELECTOR);
  const radios = document.querySelectorAll<HTMLInputElement>(RADIO_SELECTOR);
  if (!panel || !radios.length) {
    // not on language-preference page
    return;
  }

  const sync = () => {
    const selected = document.querySelector<HTMLInputElement>(`${RADIO_SELECTOR}:checked`);
    panel.hidden = selected?.value !== 'english-only';
  };

  // sync whenever the radio is changed
  radios.forEach(radio => radio.addEventListener('change', sync));

  // set initial state
  sync();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLanguagePreferenceHint);
} else {
  initLanguagePreferenceHint();
}
