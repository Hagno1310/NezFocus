import {
  discardDraftsNotOf,
  keepDrafts,
  registerDraft,
  takeDraft,
} from './drafts';

const HIEU = '1';
const TRAM = '2';
const DRAFT = { action: 'ban', days: 7, message: 'Đe dọa người khác…' };

beforeEach(() => sessionStorage.clear());

describe('Decision drafts across a session end (REQ-ADMIN-01, spec W4 Q6 / A2)', () => {
  it('keeps an open draft in the tab and gives it back once to the same admin', () => {
    const unregister = registerDraft('report:52', () => DRAFT);
    keepDrafts(HIEU);
    unregister();

    expect(takeDraft('report:52', HIEU)).toEqual(DRAFT);
    expect(takeDraft('report:52', HIEU)).toBeNull();
  });

  it('never gives one admin the draft of another', () => {
    registerDraft('report:52', () => DRAFT)();
    const unregister = registerDraft('report:52', () => DRAFT);
    keepDrafts(HIEU);
    unregister();

    expect(takeDraft('report:52', TRAM)).toBeNull();
    expect(takeDraft('report:52', HIEU)).toBeNull();
  });

  it('drops the drafts of another admin on sign-in', () => {
    const unregister = registerDraft('report:52', () => DRAFT);
    keepDrafts(HIEU);
    unregister();

    discardDraftsNotOf(TRAM);
    expect(sessionStorage.length).toBe(0);
  });

  it('keeps nothing for a panel with nothing chosen', () => {
    const unregister = registerDraft('report:52', () => null);
    keepDrafts(HIEU);
    unregister();
    expect(sessionStorage.length).toBe(0);
  });

  it('keeps only drafts still open', () => {
    registerDraft('report:52', () => DRAFT)();
    keepDrafts(HIEU);
    expect(sessionStorage.length).toBe(0);
  });
});
