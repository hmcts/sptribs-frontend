import {
  ACCESSIBILITY_STATEMENT,
  CONTACT_US,
  COOKIES,
  PRIVACY_POLICY,
  PageLink,
  TERMS_AND_CONDITIONS,
  TIMED_OUT_URL,
} from './urls';

export const signInNotRequired = (reqPath: string): boolean =>
  [ACCESSIBILITY_STATEMENT, CONTACT_US, COOKIES, PRIVACY_POLICY, TERMS_AND_CONDITIONS, TIMED_OUT_URL].includes(
    reqPath as PageLink
  );

/**
 * Class representing a "URL" as used in this codebase, i.e. either a full URL or a path with optional query and
 * fragment. E.g. "https://somehost.com/path/to/file?foo=bar#main" or "/path/to/file?foo=bar#main".
 * Internally, a dummy hostname is used for the latter, but this is stripped when converting to string.
 */
export class FlexibleURL {
  private static readonly DUMMY_HOSTNAME = 'placeholder.invalid';
  private static readonly DUMMY_BASE = `https://${FlexibleURL.DUMMY_HOSTNAME}`;

  public url: URL;

  constructor(url: URL | string) {
    this.url = url instanceof URL ? url : new URL(url, FlexibleURL.DUMMY_BASE);
  }

  public static fromString(str: string): FlexibleURL {
    return new FlexibleURL(str);
  }

  /** Convert back to string, removing the dummy hostname if it was used. */
  toString(): string {
    if (this.url.hostname === FlexibleURL.DUMMY_HOSTNAME) {
      // input was just a path/query/fragment, so return just that
      return `${this.url.pathname}${this.url.search.replace(/=$/, '')}${this.url.hash}`;
    } else {
      // input was full URL, so return full URL
      return this.url.toString();
    }
  }
}

/**
 * Update just the query string of a URL, leaving the path and fragment unchanged.
 *
 * Due to the inconsistent handling of URLs in this codebase, this function also accepts "URLs" which are just the path,
 * query string and hostname.
 */
export const updateQuery = (input: string, mutator: (params: URLSearchParams) => void): string => {
  const flexibleUrl = FlexibleURL.fromString(input);
  mutator(flexibleUrl.url.searchParams);
  return flexibleUrl.toString();
};

/** Remove any non-whitelisted query parameters (?), and any fragments (#). */
export function sanitizeUrl<T extends FlexibleURL | URL>(url: T, whitelist: string[]): T {
  if (url instanceof FlexibleURL) {
    return new FlexibleURL(sanitizeUrl(url.url, whitelist)) as T;
  } else {
    const sanitizedUrl = new URL(url);
    const newSearchParams = new URLSearchParams();
    sanitizedUrl.searchParams.forEach((value, key) => {
      if (whitelist.includes(key)) {
        newSearchParams.set(key, value);
      }
    });
    sanitizedUrl.search = newSearchParams.toString();
    sanitizedUrl.hash = '';
    return sanitizedUrl as T;
  }
}
