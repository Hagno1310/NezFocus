import { fillToWindowBottom } from './fillToWindowBottom';

describe('fillToWindowBottom (C-50: the confirm button at the bottom of the window)', () => {
  const aside = (top: () => number) => {
    const el = document.createElement('div');
    el.style.top = '24px';
    el.getBoundingClientRect = () => ({ top: top() }) as DOMRect;
    document.body.append(el);
    return el;
  };

  beforeEach(() => {
    window.innerHeight = 900;
  });

  it('reaches the bottom from below the header before any scroll', () => {
    const el = aside(() => 242);
    const stop = fillToWindowBottom(el);
    expect(el.style.height).toBe('634px');
    stop?.();
  });

  it('grows to the whole window less the margins once pinned, and follows the scroll', () => {
    let top = 242;
    const el = aside(() => top);
    const stop = fillToWindowBottom(el);
    top = -100;
    window.dispatchEvent(new Event('scroll'));
    expect(el.style.height).toBe('852px');
    stop?.();
    top = 242;
    window.dispatchEvent(new Event('scroll'));
    expect(el.style.height).toBe('852px');
  });
});
