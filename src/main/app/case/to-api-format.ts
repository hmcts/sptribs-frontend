import { Case, CaseDate, CorrespondenceLanguagePreference, formFieldsToCaseMapping, formatCase } from './case';
import { CaseData, LanguagePreference, YesOrNo } from './definition';

export type OrNull<T> = { [K in keyof T]: T[K] | null };

type ToApiConverters = Partial<Record<keyof Case, string | ((data: Case) => OrNull<Partial<CaseData>>)>>;

export const fields: ToApiConverters = {
  ...formFieldsToCaseMapping,
  languagePreference: (data: Case) => ({
    dssCaseDataLanguagePreference: toApiLanguagePreference(data.languagePreference),
  }),
  subjectDateOfBirth: (data: Case) => ({
    dssCaseDataSubjectDateOfBirth: toApiDate(data.subjectDateOfBirth),
  }),
  cicaReferenceNumber: (data: Case) => ({
    editCicaCaseDetails: {
      cicaReferenceNumber: toApiCicaReferenceNumber(data.cicaReferenceNumber),
    },
  }),
  initialCicaDecisionDate: (data: Case) => ({
    cicCaseInitialCicaDecisionDate: toApiDate(data.initialCicaDecisionDate),
  }),
};

export const toApiFormat = (data: Partial<Case>): OrNull<Partial<CaseData>> => {
  const caseData: OrNull<Partial<CaseData>> = formatCase(fields, data);

  if (data.representation === YesOrNo.NO) {
    // Clear out other representation fields if the user has selected "No" for representation
    caseData.dssCaseDataRepresentationQualified = null;
    caseData.dssCaseDataRepresentativeFullName = null;
    caseData.dssCaseDataRepresentativeOrganisationName = null;
    caseData.dssCaseDataRepresentativeContactNumber = null;
    caseData.dssCaseDataRepresentativeEmailAddress = null;
  }

  return caseData;
};

const toApiLanguagePreference = (
  languagePreference: Case['languagePreference'] | undefined
): LanguagePreference | undefined => {
  // On Case API, we have an English/Welsh distinction. However, this actually means
  // English-only vs English-and-Welsh.
  switch (languagePreference) {
    case CorrespondenceLanguagePreference.ENGLISH_ONLY:
      return LanguagePreference.ENGLISH;
    case CorrespondenceLanguagePreference.ENGLISH_AND_WELSH:
      return LanguagePreference.WELSH;
    default:
      return undefined;
  }
};

const toApiCicaReferenceNumber = (cicaReferenceNumber: string): string => {
  // Convert the first character to uppercase, since we accepted lowercase characters as user input
  return cicaReferenceNumber[0].toUpperCase() + cicaReferenceNumber.slice(1);
};

const toApiDate = (date: CaseDate | undefined): string => {
  if (!date?.year || !date?.month || !date?.day) {
    return '';
  }
  return date.year + '-' + date.month.padStart(2, '0') + '-' + date.day.padStart(2, '0');
};
