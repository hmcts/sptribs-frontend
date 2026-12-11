import { CorrespondenceLanguagePreference } from '../../../app/case/case';
import { TranslationFn } from '../../../app/controller/GetController';
import { FormContent, FormFieldsFn } from '../../../app/form/Form';
import { isFieldFilledIn } from '../../../app/form/validation';
import { ResourceReader } from '../../../modules/resourcereader/ResourceReader';

const LANGUAGE_PREFERENCE_TRANSLATION_FILE = 'language-preference';

export const form: FormContent = {
  fields: () => {
    return {
      languagePreference: {
        type: 'radios',
        classes: 'govuk-radios',
        labelSize: 'l',
        isPageHeading: true,
        label: l => l.label,
        selected: false,
        values: [
          {
            label: l => l.englishOnly,
            value: CorrespondenceLanguagePreference.ENGLISH_ONLY,
            conditionalText: l => `<div class="govuk-inset-text">${l.englishOnlyHint}</div>`,
          },
          {
            label: l => l.englishAndWelsh,
            value: CorrespondenceLanguagePreference.ENGLISH_AND_WELSH,
          },
        ],
        validator: isFieldFilledIn,
      },
    };
  },
  submit: {
    text: l => l.continue,
  },
};

export const generateContent: TranslationFn = content => {
  const resourceLoader = new ResourceReader();
  resourceLoader.Loader(LANGUAGE_PREFERENCE_TRANSLATION_FILE);
  const translations = resourceLoader.getFileContents().translations;
  const errors = resourceLoader.getFileContents().errors;

  const en = () => {
    return {
      ...translations.en,
      errors: {
        ...errors.en,
      },
    };
  };
  const cy = () => {
    return {
      ...translations.cy,
      errors: {
        ...errors.cy,
      },
    };
  };

  const languages = {
    en,
    cy,
  };

  const languageTranslation = languages[content.language]();

  return {
    ...languageTranslation,
    form: { ...form, fields: (form.fields as FormFieldsFn)(content.userCase || {}) },
  };
};
