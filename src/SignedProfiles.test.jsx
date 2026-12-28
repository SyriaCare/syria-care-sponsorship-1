// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SignedProfiles from './SignedProfiles';
import { fetchSignedConsents } from './dbWrite';

vi.mock('./dbWrite', () => ({ fetchSignedConsents: vi.fn() }));
afterEach(cleanup);

describe('SignedProfiles', () => {
  it('menyenaraikan profil yang ditandatangani dan membukanya', async () => {
    const row = { id: 'r1', orphan_id: 'o1', name: 'ANAK CONTOH', signed_at: '2026-12-01T02:00:00Z' };
    fetchSignedConsents.mockResolvedValue([row]);
    const onOpen = vi.fn();
    render(<SignedProfiles sponsorId="s1" onOpen={onOpen} />);
    fireEvent.click(await screen.findByLabelText('Lihat profil ANAK CONTOH'));
    expect(fetchSignedConsents).toHaveBeenCalledWith('s1');
    expect(onOpen).toHaveBeenCalledWith(row);
  });
});
