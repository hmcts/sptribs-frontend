import { FlexibleURL, sanitizeUrl } from '../../steps/url-utils';
import { CHECK_YOUR_ANSWERS } from '../../steps/urls';

const PREVIOUS_KEY = 'sptribs:dss:previousPages';
const SUBMITTED_KEY = 'sptribs:dss:submittedFrom';
const NON_FORM_PAGES = [
  '/cookies',
  '/privacy-policy',
  '/accessibility-statement',
  '/terms-and-conditions',
  '/contact-us',
];
const WHITELISTED_QUERY_PARAMS = ['check-answers'];

/** Set up the "back" link and submit button to use session storage to track the previous page. */
export function initGoBack(): void {
  const backLink: HTMLAnchorElement | null = document.querySelector('.govuk-back-link');
  if (backLink) {
    backLink.onclick = function (e) {
      e.preventDefault();
      onBackPressed(window.sessionStorage, window.location);
    };
  }

  const submitButton: HTMLElement | null = document.getElementById('main-form-submit');
  if (submitButton) {
    submitButton.onclick = () => onSubmitButtonPressed(window.sessionStorage, window.location);
  }

  const CYA_CHANGE_LINK_ATTRIBUTE = 'data-cya-change-link';
  document.querySelectorAll(`a[${CYA_CHANGE_LINK_ATTRIBUTE}]`).forEach(element => {
    const link = element as HTMLAnchorElement;
    link.addEventListener('click', () => onSubmitButtonPressed(window.sessionStorage, window.location));
  });

  window.onload = () => onLoad(window.sessionStorage, window.location);
}

/**
 * Uses session storage to store the previous page for every page, in the format
 * sptribs:dss:previousPages=/url-1:/url-2,/url-3:url-4.  This example would mean that
 * /url-1 was reached by submitting the form on /url-2, and /url-3 was reached by submitting the form on /url-4.
 * This function restores query parameters, but not fragments (hashes) when going back.
 */
export function onBackPressed(sessionStorage: Storage, location: Location): void {
  const previousPages = sessionStorage.getItem(PREVIOUS_KEY) ?? '';
  const previousPagesArray = previousPages
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(PreviousEntry.fromString);

  if (
    previousPagesArray.some(
      p => p.to.url.pathname === '/application-submitted' && p.from.url.pathname === '/check-your-answers'
    )
  ) {
    // Reached application-submitted. Clear history.
    sessionStorage.clear();
    location.assign('/');
    return;
  }

  if (NON_FORM_PAGES.includes(location.pathname)) {
    // Currently on a non-form page, so go back to the last "to" in the history.
    const last = previousPagesArray[previousPagesArray.length - 1];
    location.assign(last ? last.to.toString() : '/');
    return;
  }

  // Look for the *latest* entry where the "to" matches the current page.
  for (let i = previousPagesArray.length - 1; i >= 0; i--) {
    const { to, from } = previousPagesArray[i];

    if (to.url.pathname === location.pathname) {
      // Found the current page in the history, so go back to the "from" page.
      sessionStorage.setItem(
        PREVIOUS_KEY,
        previousPagesArray
          // Also remove any entries after this one, since they are now stale.
          .slice(0, i)
          .map(p => p.toString())
          .join(',')
      );
      location.assign(from.toString());
      return;
    }
  }

  // Current page not found in history, so go back to the root.
  // This could happen if the user types URLs manually, for example.
  location.assign('/');
}

export function onSubmitButtonPressed(sessionStorage: Storage, location: Location): void {
  const from = SubmittedFromEntry.fromString(location.href);
  sessionStorage.setItem(SUBMITTED_KEY, from.toString());
}

export function onLoad(sessionStorage: Storage, location: Location): void {
  const submittedFrom = sessionStorage.getItem(SUBMITTED_KEY);
  if (!submittedFrom) {
    return;
  }
  const submittedFromUrl = FlexibleURL.fromString(submittedFrom);

  const previousPages = sessionStorage.getItem(PREVIOUS_KEY) ?? '';
  const previousPagesArray = previousPages
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(PreviousEntry.fromString);

  /**
   * /foo?check-answers -> /check-your-answers should not make a back stack entry. This is to ensure that going back
   * from /check-your-answers goes back into the normal flow, not the check-answers flow.
   */
  const isReturningToSummaryFromEdit =
    location.pathname === CHECK_YOUR_ANSWERS && submittedFromUrl.url.searchParams.has('check-answers');

  if (location.pathname !== submittedFromUrl.url.pathname && !isReturningToSummaryFromEdit) {
    previousPagesArray.push(new PreviousEntry(location.href, submittedFromUrl));
  }

  sessionStorage.setItem(PREVIOUS_KEY, previousPagesArray.map(p => p.toString()).join(','));
  sessionStorage.setItem(SUBMITTED_KEY, '');
}

/** Data object for a single entry in the back stack stored at {@link PREVIOUS_KEY}. */
class PreviousEntry {
  to: FlexibleURL;
  from: FlexibleURL;

  constructor(to: FlexibleURL | URL | string, from: FlexibleURL | URL | string) {
    this.to = to instanceof FlexibleURL ? to : new FlexibleURL(to);
    this.from = from instanceof FlexibleURL ? from : new FlexibleURL(from);
  }

  static fromString(str: string): PreviousEntry {
    const [toStr, fromStr] = str.split(':');
    const fromUrl = FlexibleURL.fromString(fromStr);
    const toUrl = FlexibleURL.fromString(toStr);
    return new PreviousEntry(toUrl, fromUrl);
  }

  toString(): string {
    const sanitizedTo = sanitizeUrl(this.to, WHITELISTED_QUERY_PARAMS);
    const sanitizedFrom = sanitizeUrl(this.from, WHITELISTED_QUERY_PARAMS);
    return (
      `${sanitizedTo.url.pathname}${sanitizedTo.url.search.replace(/=$/, '')}:` +
      `${sanitizedFrom.url.pathname}${sanitizedFrom.url.search.replace(/=$/, '')}`
    );
  }
}

/** Data object for the entry stored at {@link SUBMITTED_KEY}. */
class SubmittedFromEntry {
  url: FlexibleURL;

  constructor(url: FlexibleURL | URL | string) {
    this.url = url instanceof FlexibleURL ? url : new FlexibleURL(url);
  }

  static fromString(str: string): SubmittedFromEntry {
    const url = FlexibleURL.fromString(str);
    return new SubmittedFromEntry(url);
  }

  toString(): string {
    const sanitizedUrl = sanitizeUrl(this.url, WHITELISTED_QUERY_PARAMS);
    return `${sanitizedUrl.url.pathname}${sanitizedUrl.url.search.replace(/=$/, '')}`;
  }
}
