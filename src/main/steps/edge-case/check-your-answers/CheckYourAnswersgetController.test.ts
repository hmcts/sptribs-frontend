import { mockRequest } from '../../../../test/unit/utils/mockRequest';
import { mockResponse } from '../../../../test/unit/utils/mockResponse';

import CheckYourAnswersGetController from './CheckYourAnswersGetController';

describe('CheckYourAnswersGetController', () => {
  test('clears pagesToVisitInCya before rendering', async () => {
    const controller = new CheckYourAnswersGetController('page', () => ({}));
    const req = mockRequest({ session: { pagesToVisitInCya: ['/representation-qualified'] } });
    const res = mockResponse();

    await controller.get(req, res);

    expect(req.session.pagesToVisitInCya).toEqual([]);
    expect(res.render).toHaveBeenCalledWith(expect.stringContaining('page'), expect.anything());
  });
});
