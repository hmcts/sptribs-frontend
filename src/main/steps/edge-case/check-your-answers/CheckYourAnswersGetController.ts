import autobind from 'autobind-decorator';
import { Response } from 'express';

import { AppRequest } from '../../../app/controller/AppRequest';
import { GetController } from '../../../app/controller/GetController';

@autobind
export default class CheckYourAnswersGetController extends GetController {
  public async get(req: AppRequest, res: Response): Promise<void> {
    req.session.pagesToVisitInCya = [];
    return super.get(req, res);
  }
}
