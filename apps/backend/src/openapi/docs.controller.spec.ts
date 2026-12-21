import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../configure-app.js';
import { OpenApiModule } from './openapi.module.js';

const appFor = async (env: string) => {
  const module = await Test.createTestingModule({
    imports: [OpenApiModule.forEnv(env)],
  }).compile();
  const app = module.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
};

// SRS 11.4: the spec at /api/docs in dev, nothing in production.
describe('/api/docs', () => {
  it('dev: Swagger UI and the document, outside /api/v1', async () => {
    const app = await appFor('development');
    const page = await request(app.getHttpServer())
      .get('/api/docs')
      .expect(200);
    expect(page.text).toContain('/api/docs/openapi.json');
    const doc = await request(app.getHttpServer())
      .get('/api/docs/openapi.json')
      .expect(200);
    expect(doc.body.openapi).toBe('3.1.0');
    await app.close();
  });

  it('production: not served', async () => {
    const app = await appFor('production');
    await request(app.getHttpServer()).get('/api/docs').expect(404);
    await app.close();
  });
});
