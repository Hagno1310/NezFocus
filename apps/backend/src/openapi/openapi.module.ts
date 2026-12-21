import { Module, type DynamicModule } from '@nestjs/common';
import { DocsController } from './docs.controller.js';

@Module({})
export class OpenApiModule {
  static forEnv(env: string | undefined): DynamicModule {
    return {
      module: OpenApiModule,
      controllers: env === 'production' ? [] : [DocsController],
    };
  }
}
