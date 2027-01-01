// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DateField, MonthField } from './DatePicker';

afterEach(cleanup);

describe('DateField', () => {
  it('memilih hari dan menutup kalendar', () => {
    const onChange = vi.fn();
    render(<DateField aria-label="Tarikh" value="2027-01-15" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tarikh: 15 Jan 2027' }));
    fireEvent.click(screen.getByRole('button', { name: '20 Januari 2027' }));
    expect(onChange).toHaveBeenCalledWith('2027-01-20');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('menghormati had min/max dan menutup dengan Escape tanpa menutup dialog di belakang', () => {
    const behind = vi.fn();
    document.addEventListener('keydown', behind);
    render(<DateField aria-label="Tarikh" value="2027-01-15" min="2027-01-10" max="2027-01-20" onChange={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /^Tarikh:/ }));
    expect(screen.getByRole('button', { name: '9 Januari 2027' }).disabled).toBe(true);
    expect(screen.getByRole('button', { name: '21 Januari 2027' }).disabled).toBe(true);
    fireEvent.keyDown(screen.getByRole('button', { name: '15 Januari 2027' }), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(behind).not.toHaveBeenCalled();
    document.removeEventListener('keydown', behind);
  });
  it('boleh dikosongkan hanya jika tidak wajib', () => {
    const { rerender } = render(<DateField aria-label="Tarikh" value="2027-01-15" onChange={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /^Tarikh:/ }));
    expect(screen.queryByText('Kosongkan')).not.toBeNull();
    rerender(<DateField aria-label="Tarikh" required value="2027-01-15" onChange={() => {}} />);
    expect(screen.queryByText('Kosongkan')).toBeNull();
  });
});

describe('MonthField', () => {
  it('memaparkan bulan dalam Bahasa Melayu dan menukar tahun', () => {
    const onChange = vi.fn();
    render(<MonthField aria-label="Bulan" value="2027-01" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bulan: Januari 2027' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tahun sebelumnya' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mac 2026' }));
    expect(onChange).toHaveBeenCalledWith('2026-03');
  });
});
