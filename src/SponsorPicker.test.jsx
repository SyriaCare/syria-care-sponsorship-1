// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SponsorPicker from './SponsorPicker';

const sponsors = [
  { id: 'a', name: 'SITI SARAH BINTI CONTOH', type: 'Individu', monthly: 300, email: 'sarah@example.com' },
  { id: 'b', name: 'AHMAD BIN CONTOH', type: 'Individu', monthly: 300, phone: '0120000000' },
];
const names = () => screen.getAllByRole('option').map(o => o.textContent.split(' — ')[0]);
const search = value => fireEvent.change(screen.getByLabelText('Cari penaja'), { target: { value } });

afterEach(cleanup);

describe('SponsorPicker', () => {
  it('menapis ikut nama, emel dan telefon', () => {
    render(<SponsorPicker sponsors={sponsors} value="" onChange={vi.fn()} />);
    search('contoh siti');
    expect(names()).toEqual(['SITI SARAH BINTI CONTOH']);
    search('0120');
    expect(names()).toEqual(['AHMAD BIN CONTOH']);
    search('sarah@');
    expect(names()).toEqual(['SITI SARAH BINTI CONTOH']);
  });

  it('mengekalkan penaja terpilih walaupun tidak sepadan', () => {
    render(<SponsorPicker sponsors={sponsors} value="b" onChange={vi.fn()} />);
    search('siti');
    expect(names()).toEqual(['AHMAD BIN CONTOH', 'SITI SARAH BINTI CONTOH']);
    expect(screen.getByLabelText('Pilih penaja').value).toBe('b');
  });
});
