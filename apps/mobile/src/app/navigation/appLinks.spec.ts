import { APP_LINK_HOST } from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import config, { appLinkHost } from '../../../app.config';

describe('App Links host (DEC-45)', () => {
  it('matches the host the app builds links on', () => {
    expect(appLinkHost).toBe(APP_LINK_HOST);
  });

  it('is the only host the intent filter opens', () => {
    const hosts = config.android?.intentFilters?.flatMap((f) =>
      [f.data ?? []].flat().map((d) => d.host),
    );
    expect(new Set(hosts)).toEqual(new Set([APP_LINK_HOST]));
  });
});
