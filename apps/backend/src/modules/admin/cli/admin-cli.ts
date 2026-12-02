import { NestFactory } from '@nestjs/core';
import { AdminAccountsService } from '../admin-accounts.service.js';
import { AdminCliModule } from './admin-cli.module.js';
import { runAdminMenu } from './admin-menu.js';
import { inquirerIO } from './inquirer-io.js';

// SRS 4.11: `pnpm --filter backend admin` on the backend server (dev); in the production image
// `node dist/modules/admin/cli/admin-cli.js`. Passwords are never taken from the command line.
if (process.argv.length > 2) {
  console.error(
    'Menu quản lý admin không nhận tham số. Chạy không kèm gì rồi chọn trong menu.',
  );
  process.exit(2);
}

const app = await NestFactory.createApplicationContext(AdminCliModule, {
  logger: ['error'],
});
try {
  await runAdminMenu(inquirerIO, app.get(AdminAccountsService));
} catch (err) {
  // Ctrl+C inside a prompt ends the menu quietly.
  if (!(err instanceof Error && err.name === 'ExitPromptError')) throw err;
} finally {
  await app.close();
}
