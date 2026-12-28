// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import SponsorReports from './SponsorReports';

vi.mock('./dbWrite', () => ({ REPORT_PHOTO_LIMIT: 4, validateReportPhotos: () => '', signedPhotoUrls: vi.fn(async paths => Object.fromEntries(paths.map(p => [p, `https://example.test/${p}`]))) }));
afterEach(cleanup);

describe('SponsorReports', () => {
  it('memaparkan semua laporan, tarikh sebenar dan gambar tanpa borang', async () => {
    const child = { id: 'A1', name: 'ANAK CONTOH', reports: [
      { id: '2', date: '2026-12-28', content: 'Laporan baharu', photos: ['b.jpg'] },
      { id: '1', date: '2026-10-01', content: 'Laporan lama', photos: [] },
    ] };
    render(<SponsorReports orphans={[child]} onOpen={vi.fn()} />);
    expect(screen.getByText('Laporan baharu')).toBeTruthy();
    expect(screen.getByText('Laporan lama')).toBeTruthy();
    expect(screen.getByText(/28 Disember 2026/)).toBeTruthy();
    expect((await screen.findByAltText('Gambar perkembangan 1')).getAttribute('src')).toBe('https://example.test/b.jpg');
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
