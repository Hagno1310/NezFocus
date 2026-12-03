import { confirm, input, password, rawlist, search } from '@inquirer/prompts';
import type { MenuIO } from './admin-menu.js';

export const inquirerIO: MenuIO = {
  menu: (message, choices) => rawlist({ message, choices }),

  pickAdmin: (message, choices) =>
    search({
      message: `${message} (gõ để lọc theo email)`,
      source: (term) => {
        const needle = (term ?? '').trim().toLowerCase();
        return Promise.resolve(
          choices
            .filter((c) => c.email.includes(needle))
            .map(({ name, value }) => ({ name, value })),
        );
      },
    }),

  input: (message, check, initial) =>
    input({
      message,
      default: initial,
      validate: async (value) => (await check(value)) ?? true,
    }),

  password: (message, check) =>
    password({
      message,
      mask: '•',
      validate: (value) => check(value) ?? true,
    }),

  confirm: (message) => confirm({ message, default: false }),

  print: (text) => console.log(`\n${text}\n`),
};
