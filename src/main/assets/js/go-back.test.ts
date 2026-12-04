import { onBackPressed, onLoad, onSubmitButtonPressed } from './go-back';

const PREVIOUS_KEY = 'sptribs:dss:previousPages';
const SUBMITTED_KEY = 'sptribs:dss:submittedFrom';

const mockLocation = (path: string) => {
  let current = new URL(path, 'https://foo.test');
  return {
    get href() {
      return current.toString();
    },
    get pathname() {
      return current.pathname;
    },
    assign: jest.fn((next: string) => {
      current = new URL(next, current.origin);
    }),
  } as unknown as Location;
};

const mockStorage = () => {
  const map = new Map<string, string>();

  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    clear: () => {
      map.clear();
    },
  } as Storage;
};

describe('onSubmitButtonPressed', () => {
  test('stores submittedFrom', () => {
    const sessionStorage = mockStorage();
    const location = mockLocation('/a');

    onSubmitButtonPressed(sessionStorage, location);

    expect(sessionStorage.getItem(SUBMITTED_KEY)).toBe('/a');
  });
});

describe('onLoad', () => {
  test('creates first previous entry when submittedFrom exists', () => {
    const sessionStorage = mockStorage();
    sessionStorage.setItem(SUBMITTED_KEY, '/a');
    const location = mockLocation('/b');

    onLoad(sessionStorage, location);

    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe('/b:/a');
    expect(sessionStorage.getItem(SUBMITTED_KEY)).toBe('');
  });

  test('appends entry to end', () => {
    const sessionStorage = mockStorage();
    sessionStorage.setItem(SUBMITTED_KEY, '/b');
    sessionStorage.setItem(PREVIOUS_KEY, '/b:/a');
    const location = mockLocation('/c');

    onLoad(sessionStorage, location);

    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe('/b:/a,/c:/b');
    expect(sessionStorage.getItem(SUBMITTED_KEY)).toBe('');
  });
});

describe('onBackPressed', () => {
  test('falls back to / when no previous history exists', () => {
    const sessionStorage = mockStorage();
    const location = mockLocation('/b');

    onBackPressed(sessionStorage, location);

    expect(location.assign).toHaveBeenLastCalledWith('/');
  });

  test('clears history after application submitted flow', () => {
    const sessionStorage = mockStorage();
    const location = mockLocation('/application-submitted');

    sessionStorage.setItem(PREVIOUS_KEY, '/application-submitted:/check-your-answers');

    onBackPressed(sessionStorage, location);

    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBeNull();
    expect(location.assign).toHaveBeenLastCalledWith('/');
  });

  test('truncates history at the matched current page entry', () => {
    const sessionStorage = mockStorage();
    const location = mockLocation('/d');

    // Includes a stale "future" branch after /d that should be dropped when going back from /d
    sessionStorage.setItem(PREVIOUS_KEY, '/b:/a,/c:/b,/d:/c,/e:/d');

    onBackPressed(sessionStorage, location);

    // Navigate back from /d to /c
    expect(location.assign).toHaveBeenLastCalledWith('/c');

    // History should be truncated to entries before the matched /d entry
    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe('/b:/a,/c:/b');
  });

  test('go back twice from /check-your-answers change flow', () => {
    const sessionStorage = mockStorage();

    let location = mockLocation('/');

    const navigateViaSubmit = (fromPath: string, toPath: string) => {
      location = mockLocation(fromPath);
      onSubmitButtonPressed(sessionStorage, location);

      location = mockLocation(toPath);
      onLoad(sessionStorage, location);
    };

    // /a -> /b -> /c
    navigateViaSubmit('/a', '/b');
    navigateViaSubmit('/b', '/c');

    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe('/b:/a,/c:/b');

    // -> /check-your-answers -> /b?check-answers
    navigateViaSubmit('/c', '/check-your-answers');
    navigateViaSubmit('/check-your-answers', '/b?check-answers');

    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe(
      '/b:/a,/c:/b,/check-your-answers:/c,/b?check-answers:/check-your-answers'
    );

    // <back pressed> -> /check-your-answers
    onBackPressed(sessionStorage, location);
    expect(location.assign).toHaveBeenLastCalledWith('/check-your-answers');

    // <back pressed> -> /c
    onBackPressed(sessionStorage, location);
    expect(location.assign).toHaveBeenLastCalledWith('/c');
  });
});

describe('integration: query and fragment handling', () => {
  test('onSubmitButtonPressed + onLoad + onBackPressed preserve check-answers but drop fragments', () => {
    const sessionStorage = mockStorage();

    // Simulate submit from /a?check-answers#frag-a
    onSubmitButtonPressed(sessionStorage, mockLocation('/a?check-answers#frag-a'));

    // Arrive on /b?check-answers#frag-b
    const location = mockLocation('/b?check-answers#frag-b');
    onLoad(sessionStorage, location);

    // History entry stored without fragment
    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe('/b?check-answers:/a?check-answers');

    // Back should return to /a?check-answers (no fragment)
    onBackPressed(sessionStorage, location);
    expect(location.assign).toHaveBeenLastCalledWith('/a?check-answers');
  });

  test('does not append summary predecessor when returning from change flow', () => {
    const sessionStorage = mockStorage();

    // Existing main-flow history into summary, plus opening a change page
    sessionStorage.setItem(PREVIOUS_KEY, '/b:/a,/c:/b,/check-your-answers:/c,/b?check-answers:/check-your-answers');

    // Simulate submitting edit form from /b?check-answers
    sessionStorage.setItem(SUBMITTED_KEY, '/b?check-answers');

    // Returned to summary page
    const location = mockLocation('/check-your-answers');
    onLoad(sessionStorage, location);

    // Must NOT add /check-your-answers:/b?check-answers
    expect(sessionStorage.getItem(PREVIOUS_KEY)).toBe(
      '/b:/a,/c:/b,/check-your-answers:/c,/b?check-answers:/check-your-answers'
    );
    expect(sessionStorage.getItem(SUBMITTED_KEY)).toBe('');

    // Going back from here gives us /c, not /b?check-answers
    onBackPressed(sessionStorage, location);
    expect(location.assign).toHaveBeenLastCalledWith('/c');
  });
});
