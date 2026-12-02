import { FlexibleURL, sanitizeUrl, signInNotRequired, updateQuery } from './url-utils';
import {
  ACCESSIBILITY_STATEMENT,
  CONTACT_US,
  COOKIES,
  PRIVACY_POLICY,
  PageLink,
  TERMS_AND_CONDITIONS,
  TIMED_OUT_URL,
  UPLOAD_SUPPORTING_DOCUMENTS,
} from './urls';

describe('url-utils', () => {
  describe('signInNotRequired', () => {
    it.each([
      [ACCESSIBILITY_STATEMENT, true],
      [CONTACT_US, true],
      [COOKIES, true],
      [PRIVACY_POLICY, true],
      [TERMS_AND_CONDITIONS, true],
      [TIMED_OUT_URL, true],
      [UPLOAD_SUPPORTING_DOCUMENTS, false],
    ])("when the input is '%s' signInNotRequired returns %s", (text: PageLink, expected: boolean) => {
      expect(signInNotRequired(text)).toBe(expected);
    });
  });

  describe('FlexibleURL', () => {
    type FlexibleUrlCase = {
      note: string;
      input: string;
      expected: string;
    };

    test.each<FlexibleUrlCase>([
      {
        note: 'keeps a full absolute URL unchanged',
        input: 'https://example.com/a/b?x=1#frag',
        expected: 'https://example.com/a/b?x=1#frag',
      },
      {
        note: 'keeps rooted path/query/fragment unchanged',
        input: '/edge?item=1&item=2#end',
        expected: '/edge?item=1&item=2#end',
      },
      {
        note: 'normalises non-rooted path to rooted path',
        input: 'edge/case?foo=bar#h',
        expected: '/edge/case?foo=bar#h',
      },
      {
        note: 'removes trailing equals for bare flag-style query param',
        input: '/a?check-answers=',
        expected: '/a?check-answers',
      },
    ])('$note', ({ input, expected }) => {
      expect(FlexibleURL.fromString(input).toString()).toBe(expected);
    });
  });

  describe('updateQuery', () => {
    type UpdateQueryCase = {
      note: string;
      input: string;
      mutator: (params: URLSearchParams) => void;
      expected: Record<string, string[]>;
    };

    const toQueryMap = (params: URLSearchParams): Record<string, string[]> => {
      const map: Record<string, string[]> = {};
      for (const [key, value] of params.entries()) {
        map[key] = map[key] ?? [];
        map[key].push(value);
      }
      return map;
    };

    test.each<UpdateQueryCase>([
      {
        note: 'replaces an existing param and adds a new one',
        input: '/a?x=1',
        mutator: params => {
          params.set('x', '2');
          params.set('y', '3');
        },
        expected: { x: ['2'], y: ['3'] },
      },
      {
        note: 'adds a bare flag-style param',
        input: '/a',
        mutator: params => {
          params.set('check-answers', '');
        },
        expected: { 'check-answers': [''] },
      },
      {
        note: 'appends an additional value for a repeated key',
        input: '/edge?item=1&item=2',
        mutator: params => {
          params.append('item', '3');
        },
        expected: { item: ['1', '2', '3'] },
      },
      {
        note: 'deletes a param while preserving others',
        input: '/edge?item=1&foo',
        mutator: params => {
          params.delete('foo');
        },
        expected: { item: ['1'] },
      },
    ])('$note', ({ input, mutator, expected }) => {
      const updated = updateQuery(input, mutator);
      const query = FlexibleURL.fromString(updated).url.searchParams;

      expect(toQueryMap(query)).toEqual(expected);
    });
  });

  describe('sanitizeUrl', () => {
    type SanitizeUrlCase = {
      note: string;
      input: FlexibleURL | URL;
      whitelist: string[];
      expected: string;
    };

    test.each<SanitizeUrlCase>([
      {
        note: 'keeps only whitelisted param when last of several',
        input: FlexibleURL.fromString('/foo?a=1&b=2&check-answers#frag'),
        whitelist: ['check-answers'],
        expected: '/foo?check-answers',
      },
      {
        note: 'removes all query params when none are whitelisted',
        input: FlexibleURL.fromString('/foo?a=1&b=2#frag'),
        whitelist: [],
        expected: '/foo',
      },
      {
        note: 'keeps whitelisted params and removes fragment for absolute URLs',
        input: new URL('https://example.com/foo?a=1&check-answers#frag'),
        whitelist: ['check-answers'],
        expected: 'https://example.com/foo?check-answers=', // URL.toString keeps trailing =
      },
      {
        note: 'keeps multiple whitelisted params in path URLs',
        input: FlexibleURL.fromString('/foo?a=1&b=2&c=3#frag'),
        whitelist: ['a', 'c'],
        expected: '/foo?a=1&c=3',
      },
    ])('$note', ({ input, whitelist, expected }) => {
      const result = sanitizeUrl(input, whitelist);
      expect(result.toString()).toBe(expected);
    });
  });
});
