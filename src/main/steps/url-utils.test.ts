import { signInNotRequired, updateQuery } from './url-utils';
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

  describe('updateQuery', () => {
    type UpdateQueryCase = {
      name: string;
      input: string;
      mutator: (params: URLSearchParams) => void;
      expected: string;
    };

    test.each<UpdateQueryCase>([
      {
        name: 'absolute url replace/add params and keep fragment',
        input: 'https://example.com/a/b?x=1#frag',
        mutator: params => {
          params.set('x', '2');
          params.set('y', '3');
        },
        expected: 'https://example.com/a/b?x=2&y=3#frag',
      },
      {
        name: 'absolute url add bare flag-style param',
        input: 'https://example.com/a',
        mutator: params => {
          params.set('foo', '');
        },
        expected: 'https://example.com/a?foo=',
      },
      {
        name: 'path with leading slash handles lists and deletes bare param',
        input: '/edge?item=1&item=2&foo#end',
        mutator: params => {
          params.append('item', '3');
          params.delete('foo');
        },
        expected: '/edge?item=1&item=2&item=3#end',
      },
      {
        name: 'path without leading slash normalises to leading slash and keeps hash',
        input: 'edge/case?foo=bar&baz#h',
        mutator: params => {
          params.set('foo', 'qux');
          params.set('new', 'n');
        },
        expected: '/edge/case?foo=qux&baz=&new=n#h',
      },
      {
        name: 'path with fragment and no query adds query before fragment',
        input: '/p#frag',
        mutator: params => {
          params.set('a', 'b');
        },
        expected: '/p?a=b#frag',
      },
      {
        name: 'path with ampersand query updates one param and preserves others',
        input: '/multi?first=1&second=2&third=3',
        mutator: params => {
          params.set('second', '22');
        },
        expected: '/multi?first=1&second=22&third=3',
      },
    ])('$name', ({ input, mutator, expected }) => {
      expect(updateQuery(input, mutator)).toBe(expected);
    });
  });
});
