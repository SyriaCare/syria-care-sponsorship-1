import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ upload: vi.fn(), remove: vi.fn(), updates: [] }));
vi.mock('./supabase', () => {
  const query = row => ({ eq: () => query(row), select: () => query(row), single: async () => ({ data: { id: 'o1', external_id: 'X1', ...row }, error: null }) });
  return {
    supabase: {
      from: table => ({ update: row => { h.updates.push(row); return query(row); }, insert: row => (table === 'audit_events' ? Promise.resolve({}) : query(row)) }),
      storage: { from: () => ({ upload: h.upload, remove: h.remove }) },
    },
  };
});
vi.stubGlobal('createImageBitmap', async () => ({ width: 900, height: 1040 }));
vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ fillRect() {}, drawImage() {} }), toBlob: done => done(new Blob(['x'])) }) });

const { saveOrphanRecord } = await import('./dbWrite');
const orphan = { dbId: 'o1', id: 'X1', name: 'Anak', status: 'active' };
const picture = `data:image/jpeg;base64,${btoa('abc')}`;

describe('gambar profil', () => {
  beforeEach(() => { h.updates.length = 0; h.upload.mockReset().mockResolvedValue({ error: null }); h.remove.mockReset().mockResolvedValue({}); });

  it('memuat naik gambar baharu dan menyimpan laluannya', async () => {
    const row = await saveOrphanRecord({ ...orphan, image: picture });
    expect(h.upload.mock.calls[0][0]).toMatch(/^orphans\/o1\/\d+\.jpg$/);
    expect(h.updates[0].photo_url).toBe(h.upload.mock.calls[0][0]);
    expect(row.image).toBe(picture);
  });
  it('tidak menyentuh gambar sedia ada apabila medan lain disimpan', async () => {
    await saveOrphanRecord({ ...orphan, image: null, photoPath: 'orphans/o1/1.jpg' });
    expect('photo_url' in h.updates[0]).toBe(false);
    expect(h.remove).not.toHaveBeenCalled();
  });
  it('membuang gambar hanya bila Padam ditekan', async () => {
    await saveOrphanRecord({ ...orphan, image: '', photoPath: 'orphans/o1/1.jpg' });
    expect(h.updates[0].photo_url).toBeNull();
    expect(h.remove).toHaveBeenCalledWith(['orphans/o1/1.jpg']);
  });
  it('tidak mengubah apa-apa jika muat naik gagal', async () => {
    h.upload.mockResolvedValue({ error: { message: 'no' } });
    await expect(saveOrphanRecord({ ...orphan, image: picture })).rejects.toThrow(/Gambar gagal/);
    expect(h.updates).toHaveLength(0);
  });
});
