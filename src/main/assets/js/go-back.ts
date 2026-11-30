import { FlexibleURL } from '../../steps/url-utils';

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

const backLink: HTMLAnchorElement | null = document.querySelector('.govuk-back-link');
if (backLink) {
  backLink.onclick = function (e) {
    e.preventDefault();
    onBackPressed();
  };
}

const submitButton: HTMLElement | null = document.getElementById('main-form-submit');
if (submitButton) {
  submitButton.onclick = onSubmitButtonPressed;
}

const CYA_CHANGE_LINK_ATTRIBUTE = 'data-cya-change-link';
document.querySelectorAll(`a[${CYA_CHANGE_LINK_ATTRIBUTE}]`).forEach(element => {
  const link = element as HTMLAnchorElement;
  link.addEventListener('click', onSubmitButtonPressed);
});

window.onload = onLoad;

/**
 * Uses session storage to store the previous page for every page, in the format
 * sptribs:dss:previousPages=/url-1:/url-2,/url-3:url-4.  This example would mean that
 * /url-1 was reached by submitting the form on /url-2, and /url-3 was reached by submitting the form on /url-4.
 * This function restores query parameters, but not fragments (hashes) when going back.
 */
function onBackPressed() {
  const previousPages = sessionStorage.getItem(PREVIOUS_KEY);
  if (!previousPages) {
    // Should not occur unless the user has directly typed the url, for example
    location.assign('/');
    return;
  }

  const previousPagesArray = previousPages.split(',').map(PreviousEntry.fromString);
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

  let previousPage: FlexibleURL | undefined;

  for (let i = 0; i < previousPagesArray.length; i++) {
    const to = previousPagesArray[i].to;
    const from = previousPagesArray[i].from;

    if (NON_FORM_PAGES.includes(location.pathname) && i === previousPagesArray.length - 1) {
      // Currently on a non-form page, so go back to the last "to" in the history.
      previousPage = to;
      break;
    } else if (to.url.pathname === location.pathname) {
      // Found the current page in the history, so go back to the "from" page.
      previousPage = from;
      sessionStorage.setItem(
        PREVIOUS_KEY,
        previousPagesArray
          .slice(0, previousPagesArray.length - 1)
          .map(p => p.toString())
          .join(',')
      );
      break;
    }
  }

  if (previousPage) {
    location.assign(previousPage.toString());
  } else {
    // Should not occur unless the user has directly typed the url, for example
    location.assign('/');
  }
}

function onSubmitButtonPressed() {
  const from = SubmittedFromEntry.fromString(location.href);
  sessionStorage.setItem(SUBMITTED_KEY, from.toString());
}

function onLoad() {
  const submittedFrom = sessionStorage.getItem(SUBMITTED_KEY);
  if (!submittedFrom) {
    return;
  }
  const submittedFromUrl = FlexibleURL.fromString(submittedFrom);

  const previousPages = sessionStorage.getItem(PREVIOUS_KEY);
  if (!previousPages) {
    // No back stack saved yet
    if (submittedFromUrl.url.pathname !== location.pathname) {
      // Create first entry - from submittedFrom to current page
      const entry = new PreviousEntry(location.href, submittedFromUrl);
      sessionStorage.setItem(PREVIOUS_KEY, entry.toString());
    }
    sessionStorage.setItem(SUBMITTED_KEY, '');
    return;
  }

  const previousPagesArray = previousPages.split(',').map(PreviousEntry.fromString);

  let previousAdded = false;
  for (let i = 0; i < previousPagesArray.length; i++) {
    if (previousPagesArray[i].to.url.pathname === location.pathname) {
      // Found the first entry of a navigation to the current page.
      if (submittedFromUrl.url.pathname !== location.pathname) {
        // Update the "from" of that entry to be the latest submittedFrom
        previousPagesArray[i] = new PreviousEntry(location.href, submittedFromUrl);
        previousAdded = true;
      }
      break;
    }
  }

  if (!previousAdded && location.pathname !== submittedFromUrl.url.pathname) {
    // Didn't find an entry of a navigation to the current page, so add one
    previousPagesArray.push(new PreviousEntry(location.href, submittedFromUrl));
  }

  sessionStorage.setItem(PREVIOUS_KEY, previousPagesArray.map(p => p.toString()).join());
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
    const sanitizedTo = sanitizeUrl(this.to);
    const sanitizedFrom = sanitizeUrl(this.from);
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
    const sanitizedUrl = sanitizeUrl(this.url);
    return `${sanitizedUrl.url.pathname}${sanitizedUrl.url.search.replace(/=$/, '')}`;
  }
}

/** Remove any non-whitelisted query parameters (?), and any fragments (#). */
function sanitizeUrl<T extends PreviousEntry | SubmittedFromEntry | FlexibleURL | URL>(url: T): T {
  if (url instanceof PreviousEntry) {
    return new PreviousEntry(sanitizeUrl(url.to), sanitizeUrl(url.from)) as T;
  } else if (url instanceof SubmittedFromEntry) {
    return new SubmittedFromEntry(sanitizeUrl(url.url)) as T;
  } else if (url instanceof FlexibleURL) {
    return new FlexibleURL(sanitizeUrl(url.url)) as T;
  } else {
    const sanitizedUrl = new URL(url);
    sanitizedUrl.searchParams.forEach((value, key, params) => {
      if (!WHITELISTED_QUERY_PARAMS.includes(key)) {
        params.delete(key);
      }
    });
    sanitizedUrl.hash = '';
    return sanitizedUrl as T;
  }
}
