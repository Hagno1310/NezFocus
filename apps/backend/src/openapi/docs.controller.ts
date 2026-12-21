import { Controller, Get, Header } from '@nestjs/common';
import { openApiDocument } from '@nezfocus/shared/openapi';
import { Public } from '../modules/auth/auth.decorators.js';

const page = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>NezFocus API</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
<div id="ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({ url: '/api/docs/openapi.json', dom_id: '#ui' });</script>
</body>
</html>`;

// SRS 11.4: the OpenAPI document at /api/docs, dev only (OpenApiModule is not loaded in production).
@Controller()
@Public()
export class DocsController {
  @Get('api/docs')
  @Header('Content-Type', 'text/html; charset=utf-8')
  page() {
    return page;
  }

  @Get('api/docs/openapi.json')
  json() {
    return openApiDocument();
  }
}
