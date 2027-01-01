// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SponsorPayments from './SponsorPayments';

vi.mock('./dbWrite', () => ({ validateProofFile: () => '' }));
afterEach(cleanup);
const sponsor = { id: 's1', name: 'PENAJA CONTOH' };
const row = { id: '11111111-1111-1111-1111-111111111111', sponsorId: 's1', orphanId: 'A1', orphanName: 'ANAK CONTOH', month: '2026-12', amount: 300, balance: 300, paidAt: '2026-12-30', method: 'Pindahan Bank', reference: '' };
const online = { ...row, id: '22222222-2222-2222-2222-222222222222', month: '2026-11', method: 'Bayarcash' };
const show = props => render(<SponsorPayments sponsor={sponsor} orphans={[]} payments={[row, online]} {...props} />);

describe('SponsorPayments edit dan padam', () => {
  it('membetulkan bayaran manual sahaja, bukan bayaran dalam talian', () => {
    const onEditPayment = vi.fn(async () => true);
    show({ onEditPayment, onDeletePayment: vi.fn() });
    expect(screen.getAllByLabelText(/^Edit bayaran /)).toHaveLength(1);
    fireEvent.click(screen.getByLabelText(/^Edit bayaran /));
    fireEvent.change(screen.getByLabelText('Jumlah bayaran'), { target: { value: '350' } });
    fireEvent.change(screen.getByLabelText('Kaedah bayaran'), { target: { value: 'CDM' } });
    fireEvent.click(screen.getByText('Simpan Perubahan'));
    expect(onEditPayment).toHaveBeenCalledWith(row, { amount: '350', paidAt: '2026-12-30', method: 'CDM', reference: '' });
  });
  it('memadam selepas disahkan', () => {
    const onDeletePayment = vi.fn();
    show({ onEditPayment: vi.fn(), onDeletePayment });
    fireEvent.click(screen.getByLabelText(/^Padam bayaran /));
    expect(onDeletePayment).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Padam' }));
    expect(onDeletePayment).toHaveBeenCalledWith(row);
  });
  it('tiada butang untuk penaja', () => {
    show({});
    expect(screen.queryByLabelText(/^Edit bayaran /)).toBeNull();
  });
});

describe('rekod lama (diimport)', () => {
  const old = { ...row, id: 'o1:s1:24300', month: '2026-01', method: 'MANUAL', paidAt: '2026-01-01', dateKnown: false };
  const covered = { ...old, id: 'o1:s1:24301', month: '2026-02', amount: 0, balance: 300, prepaid: true };
  const view = props => render(<SponsorPayments sponsor={sponsor} orphans={[]} payments={[old, covered]} {...props} />);

  it('boleh diedit tanpa tarikh dan dilampirkan bukti, tetapi tidak dipadam', () => {
    const onEditPayment = vi.fn(async () => true);
    view({ onEditPayment, onDeletePayment: vi.fn(), onAttachProof: vi.fn() });
    expect(screen.getAllByLabelText(/^Edit bayaran /)).toHaveLength(2);
    expect(screen.getAllByLabelText(/^Tambah bukti /)).toHaveLength(2);
    expect(screen.queryByLabelText(/^Padam bayaran /)).toBeNull();
    fireEvent.click(screen.getByLabelText(/^Edit bayaran Januari/));
    fireEvent.change(screen.getByLabelText('Rujukan bayaran'), { target: { value: 'R1' } });
    fireEvent.click(screen.getByText('Simpan Perubahan'));
    expect(onEditPayment).toHaveBeenCalledWith(old, { amount: '300', paidAt: '', method: 'MANUAL', reference: 'R1' });
  });
  it('bulan prabayar membetulkan baki dan tidak menerima tarikh', () => {
    view({ onEditPayment: vi.fn(), onDeletePayment: vi.fn() });
    fireEvent.click(screen.getByLabelText(/^Edit bayaran Februari/));
    expect(screen.getByLabelText('Jumlah bayaran').value).toBe('300');
    expect(screen.getByLabelText('Tarikh bayaran').disabled).toBe(true);
  });
});
