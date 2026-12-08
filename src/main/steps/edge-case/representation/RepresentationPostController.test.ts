import { mockRequest } from '../../../../test/unit/utils/mockRequest';
import { mockResponse } from '../../../../test/unit/utils/mockResponse';
import { YesOrNo } from '../../../app/case/definition';
import { Form } from '../../../app/form/Form';
import { isFieldFilledIn } from '../../../app/form/validation';
import * as steps from '../../../steps';
import {
  CHECK_YOUR_ANSWERS,
  CICA_REFERENCE_NUMBER,
  REPRESENTATION,
  REPRESENTATION_QUALIFIED,
  REPRESENTATIVES_DETAILS,
} from '../../urls';

import RepresentationPostController from './representationPostController';

const getNextStepUrlMock = jest.spyOn(steps, 'getNextStepUrl');

describe('RepresentationPostController', () => {
  afterEach(() => {
    getNextStepUrlMock.mockClear();
  });

  test('Should redirect back to the current page with the form data on errors', async () => {
    const errors = [{ errorType: 'required', propertyName: 'representation' }];
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const req = mockRequest({});
    const res = mockResponse();
    await controller.post(req, res);

    expect(getNextStepUrlMock).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(req.path + '#');
    expect(req.session.errors).toEqual(errors);
  });

  test('Should redirect to the representation qualified page when "Yes" radio button selected', async () => {
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const body = { representation: 'Yes' };

    const req = mockRequest({ body });
    const res = mockResponse();
    await controller.post(req, res);

    expect(getNextStepUrlMock).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(REPRESENTATION_QUALIFIED + '#');
  });

  test('Should not redirect to the representation qualified page when errors occur and "Yes" radio button selected', async () => {
    const errors = [{ errorType: 'required', propertyName: 'representation' }];
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const body = { representation: 'Yes' };

    jest
      .spyOn(Form.prototype, 'getErrors')
      .mockReturnValue([{ errorType: 'required', propertyName: 'representation' }]);

    const req = mockRequest({ body });

    const res = mockResponse();
    await controller.post(req, res);

    expect(getNextStepUrlMock).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(req.path + '#');
    expect(req.session.errors).toEqual(errors);

    (Form.prototype.getErrors as jest.Mock).mockRestore();
  });

  test('Should redirect to cica-reference-number page when "No" radio button selected', async () => {
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const body = { representation: 'No' };

    const req = mockRequest({ body, path: REPRESENTATION });
    const res = mockResponse();
    await controller.post(req, res);

    expect(getNextStepUrlMock).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(CICA_REFERENCE_NUMBER + '#');
  });

  test('Should redirect to cica-reference-number page when "No" radio button selected on form with a custom field function', async () => {
    const fieldsFn = jest.fn().mockReturnValue({
      representation: {
        type: 'radios',
        values: [
          { label: l => l.no, value: YesOrNo.YES },
          { label: l => l.yes, value: YesOrNo.NO },
        ],
        validator: isFieldFilledIn,
      },
    });
    const controller = new RepresentationPostController(fieldsFn);

    const body = { representation: 'No' };

    const req = mockRequest({ body, path: REPRESENTATION });
    const savedCase = { id: '1234', ...body };
    (req.locals.api.triggerEvent as jest.Mock).mockResolvedValue(savedCase);
    const res = mockResponse();
    await controller.post(req, res);

    expect(getNextStepUrlMock).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(CICA_REFERENCE_NUMBER + '#');
    expect(fieldsFn).toHaveBeenCalledWith(savedCase);
  });

  test.each([
    {
      name: 'No -> Yes queues representation follow-up pages and redirects to representation-qualified',
      previousRepresentation: YesOrNo.NO,
      updatedRepresentation: YesOrNo.YES,
      expectedPagesToVisitInCya: [REPRESENTATION_QUALIFIED, REPRESENTATIVES_DETAILS],
      expectedRedirect: `${REPRESENTATION_QUALIFIED}?check-answers#`,
    },
    {
      name: 'Yes -> No clears representation follow-up pages and redirects back to check-your-answers',
      previousRepresentation: YesOrNo.YES,
      updatedRepresentation: YesOrNo.NO,
      expectedPagesToVisitInCya: [],
      expectedRedirect: CHECK_YOUR_ANSWERS + '#',
    },
    {
      name: 'Yes -> Yes without follow-up pages makes no change to follow-up-pages',
      previousRepresentation: YesOrNo.YES,
      updatedRepresentation: YesOrNo.YES,
      expectedPagesToVisitInCya: [],
      expectedRedirect: CHECK_YOUR_ANSWERS + '#',
    },
    {
      name: 'Yes -> Yes with follow-up pages makes no change to follow-up-pages',
      previousRepresentation: YesOrNo.YES,
      updatedRepresentation: YesOrNo.YES,
      initialPagesToVisitInCya: [REPRESENTATION_QUALIFIED, REPRESENTATIVES_DETAILS],
      expectedPagesToVisitInCya: [REPRESENTATION_QUALIFIED, REPRESENTATIVES_DETAILS],
      expectedRedirect: `${REPRESENTATION_QUALIFIED}?check-answers#`,
    },
  ])('In CYA flow, $name', async testCase => {
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const req = mockRequest({
      body: { representation: testCase.updatedRepresentation },
      query: { 'check-answers': '' },
      userCase: { representation: testCase.previousRepresentation },
      path: REPRESENTATION,
      url: `${REPRESENTATION}?check-answers`,
      originalUrl: `${REPRESENTATION}?check-answers`,
    });
    req.session.pagesToVisitInCya = testCase.initialPagesToVisitInCya ?? [];

    const res = mockResponse();
    await controller.post(req, res);

    expect(req.session.pagesToVisitInCya).toEqual(testCase.expectedPagesToVisitInCya);
    expect(getNextStepUrlMock).toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith(testCase.expectedRedirect);
  });

  test('Should restore previous representation state and stay on current page when save fails', async () => {
    const mockForm = {
      fields: {
        representation: {
          type: 'radios',
          values: [
            { label: l => l.no, value: YesOrNo.YES },
            { label: l => l.yes, value: YesOrNo.NO },
          ],
          validator: isFieldFilledIn,
        },
      },
      submit: {
        text: l => l.continue,
      },
    };
    const controller = new RepresentationPostController(mockForm.fields);

    const req = mockRequest({
      body: { representation: YesOrNo.NO },
      path: REPRESENTATION,
      userCase: {
        representation: YesOrNo.YES,
        representationQualified: YesOrNo.YES,
        representativeFullName: 'Saved Rep',
        representativeOrganisationName: 'Saved Org',
        representativeContactNumber: '07123456789',
        representativeEmailAddress: 'saved@example.com',
      },
    });
    (req.locals.api.triggerEvent as jest.Mock).mockRejectedValue(new Error('save failed'));

    const res = mockResponse();
    await controller.post(req, res);

    expect(res.redirect).toHaveBeenCalledWith(REPRESENTATION + '#');
    expect(req.session.userCase.representation).toBe(YesOrNo.YES);
    expect(req.session.userCase.representationQualified).toBe(YesOrNo.YES);
    expect(req.session.userCase.representativeFullName).toBe('Saved Rep');
    expect(req.session.userCase.representativeOrganisationName).toBe('Saved Org');
    expect(req.session.userCase.representativeContactNumber).toBe('07123456789');
    expect(req.session.userCase.representativeEmailAddress).toBe('saved@example.com');
    expect(req.session.errors).toContainEqual({ errorType: 'errorSaving', propertyName: '*' });
  });
});
