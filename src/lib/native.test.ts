import { afterEach, describe, expect, it, vi } from 'vitest';
import { hideNativeSplash, isNativeApp, openBlob, printPage } from './native';

describe('native Brücke im Browser', () => {
  afterEach(() => vi.restoreAllMocks());

  it('erkennt den Browser als nicht nativ', () => {
    expect(isNativeApp()).toBe(false);
  });

  it('druckt im Browser über window.print', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await printPage();
    expect(print).toHaveBeenCalledOnce();
  });

  it('öffnet Anhänge im Browser in einem neuen Tab', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    URL.createObjectURL = vi.fn(() => 'blob:test');
    await openBlob(new Blob(['x'], { type: 'application/pdf' }), 'angebot.pdf');
    expect(open).toHaveBeenCalledWith('blob:test', '_blank', 'noopener');
  });

  it('lässt das Startbild im Browser in Ruhe', () => {
    expect(() => hideNativeSplash()).not.toThrow();
  });
});
