import { describe, expect, it } from 'vitest';
import { relistLedger } from './db';

// Synthetic rows only: a prepaid block of RM900 covering three months.
const month = (n, balance, received) => ({ id: `o:s:${24312 + n}`, orphanId: 'A1', sponsorId: 's', month: `2027-0${n + 1}`, amount: received, balance, prepaid: !received, paidAt: `2027-0${n + 1}-01`, dateKnown: false });
const payments = [month(0, 900, 900), month(1, 600, 0), month(2, 300, 0)];
const cells = payments.map(p => ({ orphanId: p.orphanId, sponsorId: p.sponsorId, month: p.month, balance: p.balance, received: p.amount }));

describe('relistLedger', () => {
  it('membiarkan wang diterima tidak berubah apabila hanya butiran lain diubah', () => {
    const out = relistLedger(payments, cells, payments[1], { ...payments[1], reference: 'R1' }, 300);
    expect(out.payments.map(p => p.amount)).toEqual([900, 0, 0]);
    expect(out.payments[1].reference).toBe('R1');
  });
  it('mengira semula bulan selepas baki dibetulkan', () => {
    const out = relistLedger(payments, cells, payments[0], { ...payments[0], balance: 600 }, 300);
    expect(out.cells.map(c => c.received)).toEqual([600, 300, 0]);
  });
});
