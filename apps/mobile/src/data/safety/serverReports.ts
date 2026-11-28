import { pickRepository } from '../fake';
import { fakeServerReportsRepository } from './FakeServerReportsRepository';
import { remoteServerReportsRepository } from './RemoteServerReportsRepository';

export const serverReportsRepository = pickRepository('reports', {
  remote: remoteServerReportsRepository,
  fake: fakeServerReportsRepository,
});
