import { invert } from 'lodash';

import { Case, CaseDate, CorrespondenceLanguagePreference, formFieldsToCaseMapping, formatCase } from './case';
import { CaseData, LanguagePreference } from './definition';

type FromApiConverters = Partial<Record<keyof CaseData, string | ((data: Partial<CaseData>) => Partial<Case>)>>;

const fields: FromApiConverters = {
  ...invert(formFieldsToCaseMapping),
  dssCaseDataLanguagePreference: (data: Partial<CaseData>) => ({
    languagePreference: fromApiLanguagePreference(data.dssCaseDataLanguagePreference),
  }),
  dssCaseDataSubjectDateOfBirth: (data: Partial<CaseData>) => ({
    subjectDateOfBirth: fromApiDate(data.dssCaseDataSubjectDateOfBirth),
  }),
  editCicaCaseDetails: (data: Partial<CaseData>) => ({
    cicaReferenceNumber: data.editCicaCaseDetails?.cicaReferenceNumber,
  }),
  cicCaseInitialCicaDecisionDate: (data: Partial<CaseData>) => ({
    initialCicaDecisionDate: fromApiDate(data.cicCaseInitialCicaDecisionDate),
  }),
  cicCaseApplicantDocuments: (data: Partial<CaseData>) => ({
    applicantDocuments: data.cicCaseApplicantDocuments || [],
  }),
  cicCaseFullName: (data: Partial<CaseData>) => ({
    subjectFullName: data.cicCaseFullName,
  }),
  cicCaseEmail: (data: Partial<CaseData>) => ({
    subjectEmailAddress: data.cicCaseEmail,
  }),
  cicCasePhoneNumber: (data: Partial<CaseData>) => ({
    subjectContactNumber: data.cicCasePhoneNumber,
  }),
};

export const fromApiFormat = (data: CaseData): Case => formatCase(fields, data || {});

const fromApiLanguagePreference = (
  languagePreference: CaseData['dssCaseDataLanguagePreference'] | undefined
): CorrespondenceLanguagePreference | undefined => {
  // On Case API, we have an English/Welsh distinction. However, this actually means
  // English-only vs English-and-Welsh.
  switch (languagePreference) {
    case LanguagePreference.ENGLISH:
      return CorrespondenceLanguagePreference.ENGLISH_ONLY;
    case LanguagePreference.WELSH:
      return CorrespondenceLanguagePreference.ENGLISH_AND_WELSH;
    default:
      return undefined;
  }
};

const fromApiDate = (date: string | undefined): CaseDate | undefined => {
  if (!date) {
    return;
  }

  const [y, m, d] = date.split('-');
  return { year: `${+y}`, month: `${+m}`, day: `${+d}` };
};
