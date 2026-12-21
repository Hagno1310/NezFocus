import { Controller, Get, Header, Query } from '@nestjs/common';
import { Public } from './auth.decorators.js';
import { legalLang, renderLegalPage } from './legal-page.js';

// NFR-PRIV-01, outside /api/v1 (configure-app.ts): https://APP_DOMAIN/terms and /privacy, the
// pages the app links to (DEC-45; infra/Caddyfile sends that whole host here). `?lang=en`.
@Controller()
export class LegalPageController {
  @Public()
  @Get('terms')
  @Header('Content-Type', 'text/html; charset=utf-8')
  terms(@Query('lang') lang: unknown) {
    return renderLegalPage('terms', legalLang(lang));
  }

  @Public()
  @Get('privacy')
  @Header('Content-Type', 'text/html; charset=utf-8')
  privacy(@Query('lang') lang: unknown) {
    return renderLegalPage('privacy', legalLang(lang));
  }
}
