import autobind from 'autobind-decorator';
import { Response } from 'express';

import { CITIZEN_CIC_UPDATE_CASE, YesOrNo } from '../../../app/case/definition';
import { AppRequest } from '../../../app/controller/AppRequest';
import { AnyObject, PostController } from '../../../app/controller/PostController';
import { Form, FormFields, FormFieldsFn } from '../../../app/form/Form';
import { CICA_REFERENCE_NUMBER, REPRESENTATION_QUALIFIED, REPRESENTATIVES_DETAILS } from '../../urls';

@autobind
export default class RepresentationPostController extends PostController<AnyObject> {
  constructor(protected readonly fields: FormFields | FormFieldsFn) {
    super(fields);
  }

  public async post(req: AppRequest<AnyObject>, res: Response): Promise<void> {
    const fields = typeof this.fields === 'function' ? this.fields(req.session.userCase) : this.fields;
    const form = new Form(fields);

    const { saveAndSignOut, saveBeforeSessionTimeout, _csrf, ...formData } = form.getParsedBody(req.body);

    const oldRepresentationState = {
      representation: req.session.userCase.representation,
      representationQualified: req.session.userCase.representationQualified,
      representativeFullName: req.session.userCase.representativeFullName,
      representativeOrganisationName: req.session.userCase.representativeOrganisationName,
      representativeContactNumber: req.session.userCase.representativeContactNumber,
      representativeEmailAddress: req.session.userCase.representativeEmailAddress,
    };
    Object.assign(req.session.userCase, formData);
    const newAnswer = req.session.userCase.representation;

    req.session.errors = form.getErrors(formData);
    if (req.session.errors?.length) {
      // Validation failed, keep new state to show errors against
      this.redirect(req, res);
      return;
    }

    req.session.userCase = await this.save(req, formData, CITIZEN_CIC_UPDATE_CASE);
    if (req.session.errors?.length) {
      // Save failed, restore old state to fix up navigation.
      Object.assign(req.session.userCase, oldRepresentationState);
      this.redirect(req, res);
      return;
    }

    if ('check-answers' in req.query) {
      // In CYA flow, we either go to the next page or the CYA page
      if (oldRepresentationState.representation !== YesOrNo.YES && newAnswer === YesOrNo.YES) {
        // No -> Yes. User needs to complete or review the other representation pages.
        req.session.pagesToVisitInCya = [REPRESENTATION_QUALIFIED, REPRESENTATIVES_DETAILS];
      } else if (newAnswer === YesOrNo.NO) {
        // anything -> No. User no longer needs to complete or review the other representation pages.
        req.session.pagesToVisitInCya = [];
      }
      this.redirect(req, res);
      return;
    }

    if (newAnswer === YesOrNo.YES) {
      this.redirect(req, res, REPRESENTATION_QUALIFIED);
    } else {
      this.redirect(req, res, CICA_REFERENCE_NUMBER);
    }
  }
}
