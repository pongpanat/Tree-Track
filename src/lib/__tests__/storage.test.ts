// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { storage, StorageFullError } from '../storage';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('storage', () => {
  it('seeds default data on first load', () => {
    expect(storage.getFarmers().length).toBeGreaterThan(0);
    expect(storage.getRecords().length).toBeGreaterThan(0);
  });

  it('falls back to defaults when farmers data is corrupt', () => {
    localStorage.setItem('tree_app_farmers', '{not json');
    expect(() => storage.getFarmers()).not.toThrow();
    expect(storage.getFarmers().length).toBeGreaterThan(0);
  });

  it('migrates legacy records that only have treeCount', () => {
    localStorage.setItem(
      'tree_app_records',
      JSON.stringify([{ id: 'r-x', farmerId: 'f-1', plantTypeId: 'p-1', treeCount: 42, status: 'healthy' }])
    );
    const [r] = storage.getRecords();
    expect(r.distributedCount).toBe(42);
    expect(r.remainingCount).toBe(42);
  });

  it('round-trips export and import', () => {
    storage.saveFarmers([{ id: 'f-9', name: 'ทดสอบ', phone: '', address: '', joinedDate: '' }]);
    const backup = storage.exportData();
    localStorage.clear();
    expect(storage.importData(backup)).toBe(true);
    expect(storage.getFarmers()).toEqual([{ id: 'f-9', name: 'ทดสอบ', phone: '', address: '', joinedDate: '' }]);
  });

  it('rejects malformed backups', () => {
    expect(storage.importData('nope')).toBe(false);
    expect(storage.importData(JSON.stringify({ farmers: 'x', plantTypes: [], records: [] }))).toBe(false);
    expect(storage.importData(JSON.stringify({ farmers: [{}], plantTypes: [], records: [] }))).toBe(false);
  });

  it('throws StorageFullError when quota is exceeded', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(() => storage.saveRecords([])).toThrow(StorageFullError);
  });
});
