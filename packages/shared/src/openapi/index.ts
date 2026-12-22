import * as shared from '../index.js';
import { buildOpenApi } from './document.js';
import type { TaggedEndpoint } from './endpoint.js';
import {
  accountEndpoints,
  authEndpoints,
  dmEndpoints,
  friendEndpoints,
  healthEndpoints,
} from './endpoints/account.js';
import { adminEndpoints } from './endpoints/admin.js';
import {
  attachmentEndpoints,
  messageEndpoints,
  notificationEndpoints,
} from './endpoints/messaging.js';
import {
  callEndpoints,
  reportEndpoints,
  taskEndpoints,
  voiceEndpoints,
} from './endpoints/realtime.js';
import {
  banEndpoints,
  channelEndpoints,
  inviteEndpoints,
  memberEndpoints,
  roleEndpoints,
  serverEndpoints,
} from './endpoints/servers.js';
import { studyEndpoints } from './endpoints/study.js';

export type {
  Endpoint,
  EndpointAuth,
  HttpMethod,
  TaggedEndpoint,
} from './endpoint.js';

// SRS 5.3 / 9.6 DoD 2: every REST endpoint, the source of docs/api/openapi.json.
export const allEndpoints: readonly TaggedEndpoint[] = [
  ...healthEndpoints,
  ...authEndpoints,
  ...accountEndpoints,
  ...friendEndpoints,
  ...dmEndpoints,
  ...serverEndpoints,
  ...channelEndpoints,
  ...memberEndpoints,
  ...roleEndpoints,
  ...banEndpoints,
  ...inviteEndpoints,
  ...messageEndpoints,
  ...attachmentEndpoints,
  ...notificationEndpoints,
  ...voiceEndpoints,
  ...callEndpoints,
  ...studyEndpoints,
  ...taskEndpoints,
  ...reportEndpoints,
  ...adminEndpoints,
];

export const openApiDocument = () =>
  buildOpenApi(allEndpoints, shared, {
    title: 'NezFocus API',
    version: '1.0.0',
    description:
      'REST API của NezFocus (SRS 5.2, 5.3), sinh từ schema zod trong packages/shared. Mã lỗi: SRS 11.1.',
  });
