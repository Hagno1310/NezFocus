import { pickRepository } from '../fake';
import { fakeReportSubmitRepository } from './FakeReportSubmitRepository';
import { remoteReportSubmitRepository } from './RemoteReportSubmitRepository';

export const reportSubmitRepository = pickRepository('reports', {
  remote: remoteReportSubmitRepository,
  fake: fakeReportSubmitRepository,
});
