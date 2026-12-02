import { createCrossTab } from './crossTab';

// jsdom's BroadcastChannel delivers between instances like browser tabs do.
describe('crossTab (spec W4 Q5 / B6)', () => {
  it('tells the other tabs, not itself', async () => {
    const tabA = createCrossTab();
    const tabB = createCrossTab();
    const heardA = vi.fn();
    const heardB = vi.fn();
    tabA.listen(heardA);
    tabB.listen(heardB);

    tabA.post('signed_out');
    await vi.waitFor(() => expect(heardB).toHaveBeenCalledWith('signed_out'));
    expect(heardA).not.toHaveBeenCalled();
    tabA.close();
    tabB.close();
  });

  it('ignores messages it does not know', async () => {
    const tabA = new BroadcastChannel('nezfocus-admin-session');
    const tabB = createCrossTab();
    const heard = vi.fn();
    tabB.listen(heard);
    tabA.postMessage('hello');
    tabA.postMessage('signed_in');
    await vi.waitFor(() => expect(heard).toHaveBeenCalledWith('signed_in'));
    expect(heard).toHaveBeenCalledTimes(1);
    tabA.close();
    tabB.close();
  });
});
