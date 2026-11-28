import { describe, it, expect } from 'vitest';
import {
  survivalRate,
  validateCoordinates,
  removePlantTypeFromRecords,
  recordsToCsv,
} from '../records';
import { fitWithin } from '../image';
import { PlantingRecord } from '../../types';

const baseRecord = (over: Partial<PlantingRecord> = {}): PlantingRecord => ({
  id: 'r-1',
  farmerId: 'f-1',
  plantTypeId: 'p-1',
  projectId: 'proj-1',
  distributedCount: 100,
  remainingCount: 80,
  latitude: 18.9,
  longitude: 98.9,
  photoUrl: null,
  plantingDate: '2026-05-12',
  notes: '',
  status: 'healthy',
  ...over,
});

describe('survivalRate', () => {
  it('computes rounded percentage', () => {
    expect(survivalRate(135, 150)).toBe(90);
    expect(survivalRate(1, 3)).toBe(33);
  });
  it('returns 0 when nothing distributed', () => {
    expect(survivalRate(0, 0)).toBe(0);
  });
});

describe('validateCoordinates', () => {
  it('accepts empty or valid pairs', () => {
    expect(validateCoordinates('', '')).toBeNull();
    expect(validateCoordinates(18.94, 98.9)).toBeNull();
  });
  it('rejects half-filled or out-of-range values', () => {
    expect(validateCoordinates(18.94, '')).not.toBeNull();
    expect(validateCoordinates(98.9, 18.94)).not.toBeNull(); // lat/lng swapped → lat out of range
    expect(validateCoordinates(918.9, 98.9)).not.toBeNull();
    expect(validateCoordinates(18.9, 200)).not.toBeNull();
  });
});

describe('removePlantTypeFromRecords', () => {
  it('drops single-species records of the deleted type', () => {
    const out = removePlantTypeFromRecords([baseRecord()], 'p-1');
    expect(out).toHaveLength(0);
  });

  it('keeps multi-species records and recomputes totals', () => {
    const rec = baseRecord({
      plantTypeIds: ['p-1', 'p-2'],
      speciesCounts: [
        { plantTypeId: 'p-1', distributedCount: 60, remainingCount: 50 },
        { plantTypeId: 'p-2', distributedCount: 40, remainingCount: 30 },
      ],
    });
    const [out] = removePlantTypeFromRecords([rec], 'p-1');
    expect(out.plantTypeId).toBe('p-2');
    expect(out.plantTypeIds).toEqual(['p-2']);
    expect(out.distributedCount).toBe(40);
    expect(out.remainingCount).toBe(30);
  });

  it('leaves unrelated records untouched', () => {
    const rec = baseRecord({ plantTypeId: 'p-3' });
    expect(removePlantTypeFromRecords([rec], 'p-1')[0]).toBe(rec);
  });
});

describe('recordsToCsv', () => {
  it('produces a BOM-prefixed CSV with escaped values', () => {
    const csv = recordsToCsv(
      [baseRecord({ notes: 'ดินดี, น้ำพอ "มาก"' })],
      [{ id: 'f-1', name: 'นายสมชาย', phone: '081', address: '', joinedDate: '' }],
      [{ id: 'p-1', name: 'กาแฟ', category: 'economic', description: '' }]
    );
    expect(csv.startsWith('﻿')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('PING-01');
    expect(lines[1]).toContain('นายสมชาย');
    expect(lines[1]).toContain(',80,'); // survival 80%
    expect(lines[1]).toContain('"ดินดี, น้ำพอ ""มาก"""');
  });

  it('neutralises spreadsheet formulas but keeps negative numbers', () => {
    const csv = recordsToCsv([baseRecord({ notes: '=HYPERLINK("x")', longitude: -12.5 })], [], []);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain(',-12.5,');
  });
});

describe('fitWithin', () => {
  it('fits landscape images that are too tall for the box', () => {
    // Old logic only checked width for landscape images and left this at 590x500
    expect(fitWithin(590, 500, 640, 480)).toEqual({ width: 566, height: 480 });
  });
  it('scales large photos down and never scales up', () => {
    expect(fitWithin(4000, 3000, 640, 480)).toEqual({ width: 640, height: 480 });
    expect(fitWithin(3000, 4000, 640, 480)).toEqual({ width: 360, height: 480 });
    expect(fitWithin(100, 50, 640, 480)).toEqual({ width: 100, height: 50 });
  });
});
