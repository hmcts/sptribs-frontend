import { initAll } from 'govuk-frontend';

import '../scss/main.scss';
import { initGoBack } from './go-back';
import './session-timeout';
import './cookie';
import './document-download';
import './language-preference';

initAll();
initGoBack();
