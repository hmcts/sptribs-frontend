import { Case, CaseDate, formFieldsToCaseMapping, formatCase } from './case';
import { CaseData, YesOrNo } from './definition';

export type OrNull<T> = { [K in keyof T]: T[K] | null };

type ToApiConverters = Partial<Record<keyof Case, string | ((data: Case) => OrNull<Partial<CaseData>>)>>;

export const fields: ToApiConverters = {
  ...formFieldsToCaseMapping,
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
  // Clear out representation details if the user has indicated they do not have representation
  representationQualified: (data: Case) => ({
    dssCaseDataRepresentationQualified: data.representation === YesOrNo.YES ? data.representationQualified : null,
  }),
  representativeFullName: (data: Case) => ({
    dssCaseDataRepresentativeFullName: data.representation === YesOrNo.YES ? data.representativeFullName : null,
  }),
  representativeOrganisationName: (data: Case) => ({
    dssCaseDataRepresentativeOrganisationName:
      data.representation === YesOrNo.YES ? data.representativeOrganisationName : null,
  }),
  representativeContactNumber: (data: Case) => ({
    dssCaseDataRepresentativeContactNumber:
      data.representation === YesOrNo.YES ? data.representativeContactNumber : null,
  }),
  representativeEmailAddress: (data: Case) => ({
    dssCaseDataRepresentativeEmailAddress: data.representation === YesOrNo.YES ? data.representativeEmailAddress : null,
  }),
};

export const toApiFormat = (data: Partial<Case>): CaseData => formatCase(fields, data);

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
