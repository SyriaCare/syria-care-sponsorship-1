// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DevelopmentReports from './DevelopmentReports';

vi.mock('./dbWrite', () => ({ REPORT_PHOTO_LIMIT: 4, validateReportPhotos: () => '', signedPhotoUrls: vi.fn(async () => ({})) }));
afterEach(cleanup);
const orphan = { name: 'ANAK CONTOH', reports: [{ id: '1', date: '2026-12-28', content: 'Asal', photos: ['a.jpg'] }] };

describe('DevelopmentReports edit dan padam', () => {
  it('menghantar teks baharu dan gambar yang dikekalkan', () => {
    const onEditReport = vi.fn(async () => true);
    render(<DevelopmentReports orphan={orphan} canEdit onEditReport={onEditReport} />);
    fireEvent.click(screen.getByLabelText(/Edit laporan/));
    fireEvent.change(screen.getByLabelText('Edit perkembangan'), { target: { value: 'Baharu' } });
    fireEvent.click(screen.getByLabelText('Buang gambar sedia ada 1'));
    fireEvent.click(screen.getByText('Simpan Perubahan'));
    expect(onEditReport).toHaveBeenCalledWith(orphan.reports[0], { content: 'Baharu', keep: [], files: [] });
  });

  it('memadam hanya selepas disahkan', () => {
    const onDeleteReport = vi.fn(async () => true);
    render(<DevelopmentReports orphan={orphan} canEdit onDeleteReport={onDeleteReport} />);
    fireEvent.click(screen.getByLabelText(/Padam laporan/));
    expect(onDeleteReport).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Padam' }));
    expect(onDeleteReport).toHaveBeenCalledWith(orphan.reports[0]);
  });
});
