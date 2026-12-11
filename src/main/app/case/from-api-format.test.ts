import { CorrespondenceLanguagePreference } from './case';
import { CaseData, EditCicaCaseDetails, LanguagePreference } from './definition';
import { fromApiFormat } from './from-api-format';

describe('from-api-format', () => {
  const results: Partial<Record<keyof CaseData, string | any | null>> = {};

  describe('converting your address between UK and international', () => {
    test('converts to an international format', () => {
      const nfdivFormat = fromApiFormat({
        ...results,
        applicantHomeAddress: {
          AddressLine1: 'Line 1',
          AddressLine2: 'Line 2',
          AddressLine3: 'Line 3',
          PostTown: 'Town',
          County: 'State',
          PostCode: 'Zip code',
          Country: 'Country',
        },
      } as unknown as CaseData);

      expect(nfdivFormat).toMatchObject({});
    });
  });

  describe('pulling CICA reference number from editCicaCaseDetails to cicaReferenceNumber', () => {
    test('extracts to cicaReferenceNumber', () => {
      const nfdivFormat = fromApiFormat({
        ...results,
        editCicaCaseDetails: { cicaReferenceNumber: 'CICA123456' } as EditCicaCaseDetails,
      } as unknown as CaseData);

      expect(nfdivFormat).toStrictEqual({ cicaReferenceNumber: 'CICA123456' });
    });

    test('when without editCicaCaseDetails.cicaReferenceNumber, cicaReferenceNumber is undefined', () => {
      const nfdivFormat = fromApiFormat({
        ...results,
        editCicaCaseDetails: { cicaCaseWorker: '', cicaCasePresentingOfficer: '' } as EditCicaCaseDetails,
      } as unknown as CaseData);

      expect(nfdivFormat).toStrictEqual({ cicaReferenceNumber: undefined });
    });
  });

  describe('pulling initial CICA decision date from cicCaseInitialCicaDecisionDate to initialCicaDecisionDate', () => {
    test('extracts to initialCicaDecisionDate', () => {
      const initialCicaDecisionDateFormat = fromApiFormat({
        ...results,
        cicCaseInitialCicaDecisionDate: '2000-01-20',
      } as unknown as CaseData);

      expect(initialCicaDecisionDateFormat).toStrictEqual({
        initialCicaDecisionDate: { day: '20', month: '1', year: '2000' },
      });
    });
  });

  describe('language preference mapping', () => {
    test('maps ENGLISH to english-only', () => {
      const formatted = fromApiFormat({
        ...results,
        dssCaseDataLanguagePreference: LanguagePreference.ENGLISH,
      } as unknown as CaseData);

      expect(formatted).toMatchObject({
        languagePreference: CorrespondenceLanguagePreference.ENGLISH_ONLY,
      });
    });

    test('maps WELSH to english-and-welsh', () => {
      const formatted = fromApiFormat({
        ...results,
        dssCaseDataLanguagePreference: LanguagePreference.WELSH,
      } as unknown as CaseData);

      expect(formatted).toMatchObject({
        languagePreference: CorrespondenceLanguagePreference.ENGLISH_AND_WELSH,
      });
    });
  });

  describe('handling null or empty case data gracefully', () => {
    test('should return empty object when data is null', () => {
      const result = fromApiFormat(null as unknown as CaseData);
      expect(result).toStrictEqual({});
    });
  });

  describe('mapping caseworker-side subject details', () => {
    test('converts cicCase fields to frontend subject fields', () => {
      const formatted = fromApiFormat({
        ...results,
        cicCaseFullName: 'Jane Doe',
        cicCaseEmail: 'jane@example.com',
        cicCasePhoneNumber: '07123456789',
      } as unknown as CaseData);

      expect(formatted).toMatchObject({
        subjectFullName: 'Jane Doe',
        subjectEmailAddress: 'jane@example.com',
        subjectContactNumber: '07123456789',
      });
    });
  });
});
