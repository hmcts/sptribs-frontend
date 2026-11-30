import axios from 'axios';
import config from 'config';

jest.retryTimes(20);
jest.setTimeout(5000);

const servicesToCheck = [
  { name: 'Special Tribunals Web', url: process.env.TEST_URL },
  { name: 'Special Tribunals Case API', url: config.get('services.ccd.url') },
  { name: 'IDAM Web', url: config.get('services.idam.authorizationURL') },
  { name: 'IDAM API', url: config.get('services.idam.tokenURL') },
  { name: 'Auth Provider', url: config.get('services.authProvider.url') },
  { name: 'Equality and Diversity', url: config.get('services.equalityAndDiversity.url') },
  { name: 'IDAM new hmcts web', url: config.get('services.idam.hmctsToken') },
];

const checkService = async (url: string) => {
  const response = await axios.get(url);
  if (response.status !== 200 || response.data?.status !== 'UP') {
    throw new Error(`Status: ${response.status} Data: '${JSON.stringify(response.data)}'`);
  }
};

describe.each(servicesToCheck)('Required services should return 200 status UP', ({ name, url }) => {
  const parsedUrl = new URL('/health', url as string).toString();

  test(`${name}: ${parsedUrl}`, async () => {
    await expect(checkService(parsedUrl)).resolves.not.toThrow();
  });
});

// describe('Start now should redirect to IDAM', () => {
//   test('Start Now', async () => {
//     const checkStartNow = async () => {
//       const url: string = process.env.TEST_URL + '/login';
//       const response = await axios.get(url as string);
//       if (response.status !== 200 || !response.data.includes('password')) {
//         throw new Error(`Status: ${response.status} Data: '${JSON.stringify(response.data)}'`);
//       }
//     };
//     await expect(checkStartNow()).resolves.not.toThrow();
//   });
// });

describe('Start now should redirect to IDAM', () => {
  test('Start Now', async () => {
    const baseUrl = process.env.TEST_URL;

    const first = await axios.get(`${baseUrl}/o/authorize`, {
      maxRedirects: 0,
      validateStatus: null,
    });

    expect(first.status).toBe(302);
    expect(first.headers.location).toBe('/login');

    const second = await axios.get(`${baseUrl}/login`, {
      maxRedirects: 0,
      validateStatus: null,
    });

    expect(second.status).toBe(302);
    expect(second.headers.location).toContain('idam');
  });
});

describe('Apple touch icons', () => {
  test('serves both root icons without sign-in', async () => {
    const iconPaths = [
      '/assets/images/govuk-icon-180.png',
      '/apple-touch-icon.png',
      '/apple-touch-icon-precomposed.png',
    ];
    const [govukIcon, ...rootIcons] = await Promise.all(
      iconPaths.map(iconPath =>
        axios.get(new URL(iconPath, process.env.TEST_URL).toString(), {
          maxRedirects: 0,
          responseType: 'arraybuffer',
        })
      )
    );

    for (const icon of [govukIcon, ...rootIcons]) {
      expect(icon.status).toBe(200);
      expect(icon.headers['content-type']).toBe('image/png');
    }
    for (const icon of rootIcons) {
      expect(icon.data).toEqual(govukIcon.data);
    }
  });
});
