// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import useEscape from './useEscape';

afterEach(cleanup);
const Box = ({ onClose }) => { useEscape(onClose); return <div />; };

describe('useEscape', () => {
  it('menutup dialog dengan Esc sahaja, dan berhenti selepas dialog hilang', () => {
    const onClose = vi.fn();
    const { unmount } = render(<Box onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
