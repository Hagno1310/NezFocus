import { pickRepository } from '../fake';
import { fakeReportRepository } from './FakeReportRepository';
import { remoteReportRepository } from './RemoteReportRepository';

export const reportRepository = pickRepository('reports', {
  remote: remoteReportRepository,
  fake: fakeReportRepository,
});
