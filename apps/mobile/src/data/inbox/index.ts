import { pickRepository } from '../fake';
import { fakeInboxRepository } from './FakeInboxRepository';
import { remoteInboxRepository } from './RemoteInboxRepository';

export const inboxRepository = pickRepository('inbox', {
  remote: remoteInboxRepository,
  fake: fakeInboxRepository,
});
