import { mockUserCase1, mockUserCase2, mockUserCase3, mockUserCase4 } from '../../../../test/unit/utils/mockUserCase';

import { enContent } from './content';
import {
  CICAReferenceNumberSummary,
  InitialCicaDecisionDateSummary,
  LanguageSummary,
  OtherInformationSummary,
  RepresentationSummary,
  SubjectSummaryList,
  SupportingDocumentsSummary,
  UploadAppealFormSummary,
} from './utils';
/**AdditonalFormSummary UploadFormSummary   */

describe('upload-addition-documents > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        userCase: mockUserCase1,
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/date-of-birth?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s DoB',
                  },
                ],
              },
              key: { text: 'Subject’s DoB' },
              value: { text: '27 December 1829' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/address/manual?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Address',
                  },
                ],
              },
              key: { text: 'Address' },
              value: { html: '100 Dummy Avenue<br>DummyCity<br>CITY OF Dummy<br>G11 XXL' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-preferences?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Who should receive emails about the application',
                  },
                ],
              },
              key: { text: 'Who should receive emails about the application' },
              value: { text: 'The account owner' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/subject-contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Email address of the person named on the application',
                  },
                ],
              },
              key: { text: 'Email address of the person named on the application' },
              value: { text: 'dummy@bob.com' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Contact number of the person named on the application',
                  },
                ],
              },
              key: { text: 'Contact number of the person named on the application' },
              value: { text: '012345678910' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(SubjectSummaryList(enContent, userCase)).not.toBe(expected);
    });
  });
});

describe('upload-addition-documents > named owner > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        userCase: mockUserCase2,
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/date-of-birth?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s DoB',
                  },
                ],
              },
              key: { text: 'Subject’s DoB' },
              value: { text: '27 December 1829' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/address/manual?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Address',
                  },
                ],
              },
              key: { text: 'Address' },
              value: { html: '100 Dummy Avenue<br>DummyCity<br>CITY OF Dummy<br>G11 XXL' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-preferences?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Who should receive emails about the application',
                  },
                ],
              },
              key: { text: 'Who should receive emails about the application' },
              value: { text: 'The account owner' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/subject-contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Email address of the person named on the application',
                  },
                ],
              },
              key: { text: 'Email address of the person named on the application' },
              value: { text: 'dummy@bob.com' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Contact number of the person named on the application',
                  },
                ],
              },
              key: { text: 'Contact number of the person named on the application' },
              value: { text: '012345678910' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(SubjectSummaryList(enContent, userCase)).not.toBe(expected);
    });
  });
});

describe('upload-addition-documents > named owner and both > named owner > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        userCase: mockUserCase3,
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/date-of-birth?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s DoB',
                  },
                ],
              },
              key: { text: 'Subject’s DoB' },
              value: { text: '27 December 1829' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/address/manual?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Address',
                  },
                ],
              },
              key: { text: 'Address' },
              value: { html: '100 Dummy Avenue<br>DummyCity<br>CITY OF Dummy<br>G11 XXL' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-preferences?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Who should receive emails about the application',
                  },
                ],
              },
              key: { text: 'Who should receive emails about the application' },
              value: { text: 'The account owner' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/subject-contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Email address of the person named on the application',
                  },
                ],
              },
              key: { text: 'Email address of the person named on the application' },
              value: { text: 'dummy@bob.com' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Contact number of the person named on the application',
                  },
                ],
              },
              key: { text: 'Contact number of the person named on the application' },
              value: { text: '012345678910' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/contact-details?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Contact number of the person named on the application',
                  },
                ],
              },
              key: { text: 'Contact number of the person named on the application' },
              value: { text: '012345678910' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(SubjectSummaryList(enContent, userCase)).not.toBe(expected);
    });
  });
});

describe('Additional Form Summary > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        userCase: [{ fileName: 'a.txt' }, { fileName: 'b.txt' }],
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(SupportingDocumentsSummary(enContent, userCase)).not.toBe(expected);
    });
  });
});

describe('Other information > check-your-answers', () => {
  describe('OtherInformationSummary', () => {
    test.each([
      {
        otherDocument: [{ fileName: 'a.txt' }, { fileName: 'b.txt' }],
        userCase: mockUserCase3,
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ otherDocument, userCase, expected }) => {
      expect(OtherInformationSummary(enContent, otherDocument, userCase)).not.toBe(expected);
    });
  });
});

describe('Form Summary > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        userCase: [{ fileName: 'a.txt' }, { fileName: 'b.txt' }],
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(UploadAppealFormSummary(enContent, userCase)).not.toBe(expected);
    });
  });
});

describe('Other information > check-your-answers no documents', () => {
  describe('OtherInformationSummary', () => {
    test.each([
      {
        documents: [],
        userCase: mockUserCase3,
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/full-name?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Subject’s name',
                  },
                ],
              },
              key: { text: 'Subject’s name' },
              value: { text: 'FirstName LastName' },
            },
          ],
          title: 'Applicant details',
        },
      },
    ])('return correct summary list items when %#', ({ documents, userCase, expected }) => {
      expect(OtherInformationSummary(enContent, documents, userCase)).not.toBe(expected);
    });
  });
});

describe('Representation Summary > check-your-answers', () => {
  describe('RepresentationSummary Yes Radio Button', () => {
    test.each([
      {
        documents: [],
        userCase: {
          ...mockUserCase3,
          representation: 'Yes',
          representationQualified: 'Yes',
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/representation?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Is there a representative named on completed tribunal form?',
                  },
                ],
              },
              key: { text: 'Is there a representative named on completed tribunal form?' },
              value: { text: 'Yes' },
            },
            {
              actions: {
                items: [
                  {
                    href: '/representation-qualified?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Is the named representative legally qualified?',
                  },
                ],
              },
              key: { text: 'Is the named representative legally qualified?' },
              value: { text: 'Yes' },
            },
          ],
          title: 'Representation',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(RepresentationSummary(enContent, userCase)).toStrictEqual(expected);
    });
  });

  describe('RepresentationSummary No Radio Button', () => {
    test.each([
      {
        documents: [],
        userCase: {
          ...mockUserCase3,
          representation: 'No',
          representationQualified: 'No',
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/representation?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Is there a representative named on completed tribunal form?',
                  },
                ],
              },
              key: { text: 'Is there a representative named on completed tribunal form?' },
              value: { text: 'No' },
            },
          ],
          title: 'Representation',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(RepresentationSummary(enContent, userCase)).toStrictEqual(expected);
    });
  });
});

describe('cica-reference-number > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        documents: [],
        userCase: {
          ...mockUserCase4,
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/cica-reference-number?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'CICA reference number',
                  },
                ],
              },
              key: { text: 'CICA reference number' },
              value: { text: 'testReferenceNumber123' },
            },
          ],
          title: 'Criminal Injuries Compensation Authority Reference Number',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(CICAReferenceNumberSummary(enContent, userCase)).toStrictEqual(expected);
    });
  });
});

describe('cica-decision-date > check-your-answers', () => {
  describe('applicationSummaryList', () => {
    test.each([
      {
        documents: [],
        userCase: {
          ...mockUserCase4,
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/cica-decision-date?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'Date of CICA initial review decision letter',
                  },
                ],
              },
              key: { text: 'Date of CICA initial review decision letter' },
              value: { text: '15 January 2020' },
            },
          ],
          title: 'Date of Criminal Injuries Compensation Authority initial review decision letter',
        },
      },
    ])('return correct summary list items when %#', ({ userCase, expected }) => {
      expect(InitialCicaDecisionDateSummary(enContent, userCase)).toStrictEqual(expected);
    });
  });
});

describe('language-preference > check-your-answers', () => {
  describe('LanguageSummary', () => {
    test.each([
      {
        userCase: {
          ...mockUserCase4,
          languagePreference: 'english-only',
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/language-preference?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'What language do you want us to use when we contact you?',
                  },
                ],
              },
              key: { text: 'What language do you want us to use when we contact you?' },
              value: { text: 'English only' },
            },
          ],
          title: 'Language preference',
        },
      },
      {
        userCase: {
          ...mockUserCase4,
          languagePreference: 'english-and-welsh',
        },
        expected: {
          rows: [
            {
              actions: {
                items: [
                  {
                    href: '/language-preference?check-answers',
                    text: 'change',
                    attributes: { 'data-cya-change-link': true },
                    visuallyHiddenText: 'What language do you want us to use when we contact you?',
                  },
                ],
              },
              key: { text: 'What language do you want us to use when we contact you?' },
              value: { text: 'English and Welsh' },
            },
          ],
          title: 'Language preference',
        },
      },
    ])('return correct language summary when %#', ({ userCase, expected }) => {
      expect(LanguageSummary(enContent, userCase)).toStrictEqual(expected);
    });
  });
});
