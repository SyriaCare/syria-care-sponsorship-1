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
