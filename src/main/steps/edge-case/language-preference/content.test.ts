import { CorrespondenceLanguagePreference } from '../../../app/case/case';
import { FormContent, FormFields, FormOptions } from '../../../app/form/Form';
import { isFieldFilledIn } from '../../../app/form/validation';
import { ResourceReader } from '../../../modules/resourcereader/ResourceReader';
import { CommonContent } from '../../common/common.content';

import { generateContent } from './content';

jest.mock('../../../app/form/validation');

const resourceLoader = new ResourceReader();
resourceLoader.Loader('language-preference');
const translations = resourceLoader.getFileContents().translations;
const errors = resourceLoader.getFileContents().errors;

const EN = 'en';
const CY = 'cy';

const en = {
  ...translations.en,
  errors: {
    ...errors.en,
  },
};

const cy = {
  ...translations.cy,
  errors: {
    ...errors.cy,
  },
};

describe('language-preference', () => {
  const commonContent = { language: EN, userCase: {} } as CommonContent;

  test('should return correct english content', () => {
    const generatedContent = generateContent(commonContent);
    expect(generatedContent.serviceName).toEqual(en.serviceName);
    expect(generatedContent.title).toEqual(en.title);
    expect(generatedContent.label).toEqual(en.label);
    expect(generatedContent.line2).toEqual(en.line2);
    expect(generatedContent.englishOnly).toEqual(en.englishOnly);
    expect(generatedContent.englishAndWelsh).toEqual(en.englishAndWelsh);
    expect(generatedContent.englishOnlyHint).toEqual(en.englishOnlyHint);
    expect(generatedContent.errors).toEqual(en.errors);
  });

  test('should return correct welsh content', () => {
    const generatedContent = generateContent({ ...commonContent, language: CY });
    expect(generatedContent.serviceName).toEqual(cy.serviceName);
    expect(generatedContent.title).toEqual(cy.title);
    expect(generatedContent.label).toEqual(cy.label);
    expect(generatedContent.line2).toEqual(cy.line2);
    expect(generatedContent.englishOnly).toEqual(cy.englishOnly);
    expect(generatedContent.englishAndWelsh).toEqual(cy.englishAndWelsh);
    expect(generatedContent.englishOnlyHint).toEqual(cy.englishOnlyHint);
    expect(generatedContent.errors).toEqual(cy.errors);
  });

  /* eslint-disable @typescript-eslint/ban-types */
  test('should contain languagePreference field', () => {
    const generatedContent = generateContent(commonContent);
    const form = generatedContent.form as FormContent;
    const fields = form.fields as FormFields;
    const field = fields.languagePreference as FormOptions;

    expect(field.type).toBe('radios');
    expect(field.classes).toBe('govuk-radios');
    expect((field.label as Function)(generatedContent)).toBe(en.label);
    expect(field.isPageHeading).toBeTruthy();

    expect((field.values[0].label as Function)(generatedContent)).toBe(en.englishOnly);
    expect(field.values[0].value).toBe(CorrespondenceLanguagePreference.ENGLISH_ONLY);
    expect((field.values[0].conditionalText as Function)(generatedContent)).toContain(en.englishOnlyHint);

    expect((field.values[1].label as Function)(generatedContent)).toBe(en.englishAndWelsh);
    expect(field.values[1].value).toBe(CorrespondenceLanguagePreference.ENGLISH_AND_WELSH);

    expect(field.validator).toBe(isFieldFilledIn);
  });

  test('should contain continue button', () => {
    const generatedContent = generateContent(commonContent);
    const form = generatedContent.form as FormContent;
    expect((form.submit?.text as Function)(generatedContent)).toBe(en.continue);
  });
  /* eslint-enable @typescript-eslint/ban-types */
});
