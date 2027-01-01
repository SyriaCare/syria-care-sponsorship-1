import { describe, expect, it } from 'vitest';
import { mergeCsvRecord } from './csvMerge';

const existing = { id: 'A1', name: 'Anak', sponsorId: 's1', startDate: '2026-01-01', endDate: '2027-12-31', monthlyAmount: 150, status: 'inactive', ngo: 'EMAAR', ngoId: 'n1', arabicName: 'اسم' };

describe('mergeCsvRecord', () => {
  it('tidak memadam data sedia ada dengan sel kosong atau nilai lalai', () => {
    const next = mergeCsvRecord(existing, { id: 'A1', name: 'Anak Baharu', status: '', arabicName: '', endDate: '', monthlyAmount: 300, ngo: '' });
    expect(next).toMatchObject({ name: 'Anak Baharu', sponsorId: 's1', startDate: '2026-01-01', endDate: '2027-12-31', monthlyAmount: 150, status: 'inactive', ngoId: 'n1', arabicName: 'اسم' });
  });
  it('menukar pautan NGO apabila fail menamakan NGO lain', () => {
    expect(mergeCsvRecord(existing, { ngo: 'ULFAH' }, [{ id: 'n2', code: 'ULFAH', name: 'ULFAH' }]).ngoId).toBe('n2');
    expect(mergeCsvRecord(existing, { ngo: 'LAIN' }, []).ngoId).toBeNull();
  });
  it('mengembalikan rekod baharu tanpa ubah', () => {
    const record = { id: 'B2' };
    expect(mergeCsvRecord(undefined, record)).toBe(record);
  });
});
