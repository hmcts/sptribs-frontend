import path from 'path';

import { Environment, FileSystemLoader } from 'nunjucks';

import lookupTranslations from '../../resources/cica-lookup/translation.json';
import landingTranslations from '../../resources/landing/translation.json';
import { form as lookupForm } from '../../steps/cica-lookup/content';

const root = path.join(__dirname, '..', '..');
const templates = new Environment(
  new FileSystemLoader([
    path.join(root, 'steps'),
    path.join(root, '..', '..', 'node_modules', 'govuk-frontend', 'dist'),
    path.join(root, 'views'),
    path.join(root, 'routes', 'authless', 'views'),
  ]),
  { autoescape: true }
);

templates.addGlobal('globals', { basePath: '', dynatrace: { dynatraceUrl: '/monitor.js' } });
templates.addGlobal('getError', () => false);
templates.addGlobal('getContent', function (prop) {
  return typeof prop === 'function' ? prop(this.ctx) : prop;
});

const page = {
  title: 'What is your date of birth?',
  serviceName: 'Example service',
  govUk: 'GOV.UK',
  errorPrefix: 'Error:',
  isLoggedIn: true,
  signOut: 'Sign out',
  signIn: 'Sign in',
  phase: 'BETA',
  feedback: 'Give feedback',
  languageToggleText: '',
  languageToggleLng: '',
  content: { serviceTitle: 'Example service', banner: 'Give feedback' },
  language: 'Cymraeg',
  ToggleLanguage: 'cy',
  loginURL: '/login',
};

describe('GOV.UK page templates', () => {
  test.each([
    ['common/page.njk', 'What is your date of birth?'],
    ['timed-out/template.njk', 'You have been signed out'],
    ['save-sign-out/template.njk', 'Your application has been saved'],
  ])('%s puts the page title before the service name and GOV.UK', (template, title) => {
    const html = templates.render(template, { ...page, title });

    expect(html.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim()).toBe(`${title} - Example service - GOV.UK`);
  });

  test.each([
    { sessionErrors: [{ propertyName: 'applicantDateOfBirth', errorType: 'required' }] },
    { FileErrors: [{ propertyName: 'documents', errorType: 'required' }] },
  ])('keeps the error prefix before the page title for %o', errors => {
    const html = templates.render('common/page.njk', { ...page, ...errors });

    expect(html.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim()).toBe(
      'Error: What is your date of birth? - Example service - GOV.UK'
    );
  });

  test('does not add an error prefix for empty error lists', () => {
    const html = templates.render('common/page.njk', { ...page, sessionErrors: [], FileErrors: [] });

    expect(html.match(/<title>([\s\S]*?)<\/title>/)?.[1].trim()).toBe(
      'What is your date of birth? - Example service - GOV.UK'
    );
  });

  test('the case lookup displays the submitted reference safely alongside the error summary', () => {
    const html = templates.render('cica-lookup/template.njk', {
      ...page,
      ...lookupTranslations.translations.en,
      form: lookupForm,
      errors: lookupTranslations.errors.en,
      errorSummaryHeading: 'There is a problem',
      sessionErrors: [{ propertyName: 'ccdReference', errorType: 'containsInvalidCharacters' }],
      ccdReferenceForRetry: '<1234 - 5678 - 9012 - 3456>',
    });

    const referenceInput = html.match(/<input[^>]+id="ccdReference"[^>]*>/)?.[0];
    expect(referenceInput).toContain('value="&lt;1234 - 5678 - 9012 - 3456&gt;"');
    expect(html).toContain('href="#ccdReference"');
    expect(html).toContain(lookupTranslations.errors.en.ccdReference.containsInvalidCharacters);
  });

  test.each([
    'common/page.njk',
    'timed-out/template.njk',
    'save-sign-out/template.njk',
    'template.njk',
    'landing.njk',
    'authless-templates.njk',
  ])('%s renders one semantic header and footer', template => {
    const html = templates.render(template, page);

    expect(html.match(/<header\b/g)).toHaveLength(1);
    expect(html.match(/<footer\b/g)).toHaveLength(1);
    expect(html).toContain('href="/assets/images/favicon.svg"');
  });

  test('the main page puts the service name and sign-out next to the GOV.UK logo', () => {
    const html = templates.render('common/page.njk', page);
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));

    expect(header).toContain('app-header__container');
    expect(header).toContain('href="//gov.uk"');
    expect(header.indexOf('govuk-header__logo')).toBeLessThan(header.indexOf('app-header__service-name'));
    expect(header.indexOf('app-header__service-name')).toBeLessThan(header.indexOf('app-header__account-link'));
    expect(header).toContain('class="govuk-link govuk-link--inverse app-header__service-name" href="/"');
    expect(header).toMatch(/<nav class="app-header__navigation"[^>]*>[\s\S]*?href="\/logout"/);
    expect(header).not.toContain('govuk-service-navigation');
    expect(header).toContain('govuk-phase-banner');
    expect(html.indexOf('govuk-back-link')).toBeGreaterThan(html.indexOf('</header>'));
  });

  test('the logged-out page offers sign-in beside the service name', () => {
    const html = templates.render('common/page.njk', { ...page, isLoggedIn: false });
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));

    expect(header).toContain('app-header__service-name');
    expect(header).toContain('class="govuk-link govuk-link--inverse app-header__account-link" href="/"');
    expect(header).toContain('Sign in');
    expect(header).not.toContain('href="/logout"');
  });

  test.each(['common/page.njk', 'timed-out/template.njk', 'save-sign-out/template.njk'])(
    '%s places the skip link before the cookie banner and the header',
    template => {
      const html = templates.render(template, page);

      expect(html).toContain('govuk-skip-link');
      expect(html).toContain('govuk-cookie-banner');
      expect(html.indexOf('govuk-skip-link')).toBeLessThan(html.indexOf('govuk-cookie-banner'));
      expect(html.indexOf('govuk-cookie-banner')).toBeLessThan(html.indexOf('<header'));
    }
  );

  test('the timed-out page keeps the service name in the top header without a sign-out link', () => {
    const html = templates.render('timed-out/template.njk', page);
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));

    expect(header).toContain('app-header__service-name');
    expect(header).not.toContain('app-header__account-link');
    expect(header).not.toContain('href="/logout"');
  });

  test('the signed-out page has only the GOV.UK logo in the top header', () => {
    const html = templates.render('save-sign-out/template.njk', page);
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));

    expect(header).toContain('govuk-header__logo');
    expect(header).not.toContain('app-header__navigation');
    expect(header).not.toContain('govuk-service-navigation');
  });

  test('the authless landing keeps its service name in the blue header and the language link below it', () => {
    const html = templates.render('landing.njk', { ...page, content: landingTranslations.translations.en });
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));

    expect(header).toContain('app-header__container');
    expect(header.indexOf('govuk-header__logo')).toBeLessThan(header.indexOf('app-header__service-name'));
    expect(header).toContain('class="govuk-link govuk-link--inverse app-header__service-name" href="/"');
    expect(header).toContain(landingTranslations.translations.en.serviceTitle);
    expect(header).not.toContain('govuk-service-navigation');
    expect(header).not.toContain('app-header__account-link');
    expect(header.indexOf('app-header__service-name')).toBeLessThan(header.indexOf('govuk-phase-banner'));
    expect(header).toContain('href="?lang=cy"');
  });
});
