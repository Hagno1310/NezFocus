import { RequestMethod, type INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { HttpExceptionFilter } from './common/http-exception.filter.js';

// Shared by main.ts and e2e tests so both run the same pipeline.
export const configureApp = (app: INestApplication) => {
  // SRS 5.2. REQ-SRV-07: the invite redirect page and assetlinks.json live at the site root.
  app.setGlobalPrefix('api/v1', {
    exclude: [
      { path: 'invite/:code', method: RequestMethod.GET },
      { path: '.well-known/assetlinks.json', method: RequestMethod.GET },
      { path: 'terms', method: RequestMethod.GET },
      { path: 'privacy', method: RequestMethod.GET },
      { path: 'api/docs', method: RequestMethod.GET },
      { path: 'api/docs/openapi.json', method: RequestMethod.GET },
    ],
  });
  app.useGlobalFilters(new HttpExceptionFilter());
  // SRS 5.3: the admin web signs in with the `admin_session` cookie.
  app.use(cookieParser());
  // SRS 5.5: LiveKit signs the raw bytes of its webhook (application/webhook+json), keep them.
  (app as NestExpressApplication).useBodyParser('text', {
    type: 'application/webhook+json',
  });
  // One proxy hop (Caddy, SRS 7.1.1): req.ip is the client, so per-IP limits (REQ-AUTH-02) work.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);
};
