/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Farmer, PlantType, PlantingRecord } from '../types';

// Default / Seed Data in Thai
const DEFAULT_FARMERS: Farmer[] = [
  {
    id: 'f-1',
    name: 'นายสมชาย รักเกษตร',
    phone: '081-234-5678',
    address: 'หมู่ 4 ต.สะลวง อ.แม่ริม จ.เชียงใหม่',
    joinedDate: '2026-01-15',
    projectId: 'proj-3',
  },
  {
    id: 'f-2',
    name: 'นางสาวสมพร ปลูกต้นไม้',
    phone: '089-876-5432',
    address: 'หมู่ 1 ต.ห้วยสัก อ.เมือง จ.เชียงราย',
    joinedDate: '2026-02-20',
    projectId: 'proj-1',
  },
  {
    id: 'f-3',
    name: 'นายวีระชัย พิทักษ์ป่า',
    phone: '085-555-4433',
    address: 'หมู่ 9 ต.ทุ่งสมอ อ.เขาค้อ จ.เพชรบูรณ์',
    joinedDate: '2026-03-10',
    projectId: 'proj-2',
  },
];

const DEFAULT_PLANT_TYPES: PlantType[] = [
  {
    id: 'p-1',
    name: 'กาแฟอาราบิก้า',
    category: 'economic',
    description: 'พืชเศรษฐกิจยอดนิยม เหมาะสำหรับพื้นที่สูง ทนร่มเงาไม้ใหญ่อื่นๆ',
  },
  {
    id: 'p-2',
    name: 'ซิลเวอร์โอ๊ค',
    category: 'timber',
    description: 'ไม้ป่าโตไว ให้ร่มเงาในแปลงกาแฟ ลำต้นตรง ไม้เนื้อสวยทรงคุณค่า',
  },
  {
    id: 'p-3',
    name: 'เนียง',
    category: 'timber',
    description: 'ไม้ยืนต้นทรงพุ่ม ให้ร่มเงาในแปลงกาแฟ เมล็ดและฝักใช้เป็นผักเหนาะรสดี',
  },
  {
    id: 'p-4',
    name: 'กาแฟโรบัสต้า (ชุมพร)',
    category: 'economic',
    description: 'พืชเศรษฐกิจพันธุ์เด่นจังหวัดชุมพร ให้ผลดก ทนทานต่อโรคและสภาพอากาศ',
  },
  {
    id: 'p-5',
    name: 'กาแฟโรบัสต้า (TS5)',
    category: 'economic',
    description: 'สายพันธุ์กาแฟโรบัสต้า TS5 ให้ผลผลิตสูง ต้านทานโรคราสนิม และทนแล้งได้ดี',
  },
  {
    id: 'p-6',
    name: 'มะขามเปรี้ยว/มะขามหวาน',
    category: 'fruit',
    description: 'ไม้ยืนต้นเอนกประสงค์ ให้ผลผลิตฝักสด/ฝักแปรรูป และร่มเงาในสวน',
  },
];

const DEFAULT_RECORDS: PlantingRecord[] = [
  {
    id: 'r-1',
    farmerId: 'f-1',
    plantTypeId: 'p-1',
    projectId: 'proj-3',
    distributedCount: 150,
    remainingCount: 135,
    latitude: 18.9432,
    longitude: 98.9015,
    photoUrl: null, // Initial seed records can have placeholder images in UI
    plantingDate: '2026-05-12',
    notes: 'ปลูกแซมในสวนป่าธรรมชาติ เจริญเติบโตได้ดีภายใต้ร่มเงาไม้ใหญ่',
    status: 'healthy',
  },
  {
    id: 'r-2',
    farmerId: 'f-2',
    plantTypeId: 'p-3',
    projectId: 'proj-1',
    distributedCount: 80,
    remainingCount: 80,
    latitude: 19.8241,
    longitude: 99.8512,
    photoUrl: null,
    plantingDate: '2026-06-01',
    notes: 'ปลูกบริเวณแนวเขตแดนสวน ทนแล้งได้ดี กำลังเริ่มแตกใบใหม่',
    status: 'growing',
  },
  {
    id: 'r-3',
    farmerId: 'f-3',
    plantTypeId: 'p-2',
    projectId: 'proj-2',
    distributedCount: 50,
    remainingCount: 35,
    latitude: 16.6321,
    longitude: 101.0114,
    photoUrl: null,
    plantingDate: '2026-06-15',
    notes: 'ปลูกบริเวณเนินเขา มีการขุดร่องน้ำและปูพลาสติกคลุมโคนต้น',
    status: 'needs_care',
  },
  {
    id: 'r-4',
    farmerId: 'f-1',
    plantTypeId: 'p-5',
    projectId: 'proj-4',
    distributedCount: 120,
    remainingCount: 110,
    latitude: 18.8920,
    longitude: 98.9800,
    photoUrl: null,
    plantingDate: '2026-07-01',
    notes: 'แปลงตรวจวัดคาร์บอนพิกัดสีเขียว ติดตั้งแท็กหมุด GPS ดาวเทียมเรียบร้อย',
    status: 'healthy',
  },
];

// LocalStorage Keys
const KEYS = {
  FARMERS: 'tree_app_farmers',
  PLANT_TYPES: 'tree_app_plant_types',
  RECORDS: 'tree_app_records',
};

/** ข้อผิดพลาดเมื่อพื้นที่เก็บข้อมูลของเบราว์เซอร์เต็ม (มักเกิดจากรูปภาพจำนวนมาก) */
export class StorageFullError extends Error {
  constructor() {
    super('พื้นที่จัดเก็บข้อมูลในเบราว์เซอร์เต็ม กรุณาลดจำนวนรูปภาพ หรือสำรองข้อมูลแล้วลบบันทึกเก่าออก');
    this.name = 'StorageFullError';
  }
}

const writeKey = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) {
      throw new StorageFullError();
    }
    throw e;
  }
};

const isArrayOfObjects = (v: unknown): v is Record<string, unknown>[] =>
  Array.isArray(v) && v.every((x) => x !== null && typeof x === 'object');

// LocalStorage Helper functions
export const storage = {
  getFarmers(): Farmer[] {
    const data = localStorage.getItem(KEYS.FARMERS);
    if (!data) {
      localStorage.setItem(KEYS.FARMERS, JSON.stringify(DEFAULT_FARMERS));
      return DEFAULT_FARMERS;
    }
    try {
      const parsed = JSON.parse(data);
      return isArrayOfObjects(parsed) ? (parsed as unknown as Farmer[]) : DEFAULT_FARMERS;
    } catch (e) {
      console.error('Error parsing farmers from localStorage:', e);
      return DEFAULT_FARMERS;
    }
  },

  saveFarmers(farmers: Farmer[]): void {
    writeKey(KEYS.FARMERS, farmers);
  },

  getPlantTypes(): PlantType[] {
    const data = localStorage.getItem(KEYS.PLANT_TYPES);
    if (!data) {
      localStorage.setItem(KEYS.PLANT_TYPES, JSON.stringify(DEFAULT_PLANT_TYPES));
      return DEFAULT_PLANT_TYPES;
    }
    try {
      let parsed = JSON.parse(data) as PlantType[];
      let updated = false;

      parsed = parsed.map((p) => {
        if (p.name === 'ทุเรียนหมอนทอง') {
          updated = true;
          return {
            ...p,
            name: 'ซิลเวอร์โอ๊ค',
            category: 'timber' as const,
            description: 'ไม้ป่าโตไว ให้ร่มเงาในแปลงกาแฟ ลำต้นตรง ไม้เนื้อสวยทรงคุณค่า',
          };
        }
        if (p.name === 'ไม้สักทอง') {
          updated = true;
          return {
            ...p,
            name: 'เนียง',
            category: 'timber' as const,
            description: 'ไม้ยืนต้นทรงพุ่ม ให้ร่มเงาในแปลงกาแฟ เมล็ดและฝักใช้เป็นผักเหนาะรสดี',
          };
        }
        if (p.name === 'ยางพารา') {
          updated = true;
          return {
            ...p,
            name: 'กาแฟโรบัสต้า (ชุมพร)',
            category: 'economic' as const,
            description: 'พืชเศรษฐกิจพันธุ์เด่นจังหวัดชุมพร ให้ผลดก ทนทานต่อโรคและสภาพอากาศ',
          };
        }
        if (p.name === 'ไม้พะยูง') {
          updated = true;
          return {
            ...p,
            name: 'กาแฟโรบัสต้า (TS5)',
            category: 'economic' as const,
            description: 'สายพันธุ์กาแฟโรบัสต้า TS5 ให้ผลผลิตสูง ต้านทานโรคราสนิม และทนแล้งได้ดี',
          };
        }
        return p;
      });

      if (!parsed.some((p) => p.name === 'มะขามเปรี้ยว/มะขามหวาน' || p.id === 'p-6')) {
        updated = true;
        parsed.push({
          id: 'p-6',
          name: 'มะขามเปรี้ยว/มะขามหวาน',
          category: 'fruit',
          description: 'ไม้ยืนต้นเอนกประสงค์ ให้ผลผลิตฝักสด/ฝักแปรรูป และร่มเงาในสวน',
        });
      }

      if (updated) {
        localStorage.setItem(KEYS.PLANT_TYPES, JSON.stringify(parsed));
      }
      return parsed;
    } catch {
      return DEFAULT_PLANT_TYPES;
    }
  },

  savePlantTypes(types: PlantType[]): void {
    writeKey(KEYS.PLANT_TYPES, types);
  },

  getRecords(): PlantingRecord[] {
    const data = localStorage.getItem(KEYS.RECORDS);
    if (!data) {
      localStorage.setItem(KEYS.RECORDS, JSON.stringify(DEFAULT_RECORDS));
      return DEFAULT_RECORDS;
    }
    try {
      const parsed = JSON.parse(data) as PlantingRecord[];
      let migrated = false;
      const migratedRecords = parsed.map((r) => {
        if (r.distributedCount === undefined || r.remainingCount === undefined) {
          migrated = true;
          const legacyCount = typeof r.treeCount === 'number' ? r.treeCount : 100;
          return {
            ...r,
            distributedCount: legacyCount,
            remainingCount: legacyCount,
          };
        }
        return r;
      });
      if (migrated) {
        localStorage.setItem(KEYS.RECORDS, JSON.stringify(migratedRecords));
      }
      return migratedRecords;
    } catch (e) {
      console.error('Error parsing records from localStorage:', e);
      return DEFAULT_RECORDS;
    }
  },

  saveRecords(records: PlantingRecord[]): void {
    writeKey(KEYS.RECORDS, records);
  },

  // Reset to original seed data
  resetToDefaults(): void {
    localStorage.setItem(KEYS.FARMERS, JSON.stringify(DEFAULT_FARMERS));
    localStorage.setItem(KEYS.PLANT_TYPES, JSON.stringify(DEFAULT_PLANT_TYPES));
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(DEFAULT_RECORDS));
  },

  // Export full backup as JSON
  exportData(): string {
    const backup = {
      farmers: this.getFarmers(),
      plantTypes: this.getPlantTypes(),
      records: this.getRecords(),
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(backup, null, 2);
  },

  // Import full backup
  importData(jsonString: string): boolean {
    try {
      const backup = JSON.parse(jsonString);
      if (
        !backup ||
        !isArrayOfObjects(backup.farmers) ||
        !isArrayOfObjects(backup.plantTypes) ||
        !isArrayOfObjects(backup.records)
      ) {
        return false;
      }
      const hasIds = [...backup.farmers, ...backup.plantTypes, ...backup.records].every(
        (x) => typeof x.id === 'string'
      );
      if (!hasIds) return false;

      // เขียนทั้งหมด หากล้มเหลวกลางทาง ให้ย้อนกลับเป็นข้อมูลเดิม
      const previous = {
        farmers: localStorage.getItem(KEYS.FARMERS),
        plantTypes: localStorage.getItem(KEYS.PLANT_TYPES),
        records: localStorage.getItem(KEYS.RECORDS),
      };
      try {
        this.saveFarmers(backup.farmers as unknown as Farmer[]);
        this.savePlantTypes(backup.plantTypes as unknown as PlantType[]);
        this.saveRecords(backup.records as unknown as PlantingRecord[]);
      } catch (e) {
        if (previous.farmers !== null) localStorage.setItem(KEYS.FARMERS, previous.farmers);
        if (previous.plantTypes !== null) localStorage.setItem(KEYS.PLANT_TYPES, previous.plantTypes);
        if (previous.records !== null) localStorage.setItem(KEYS.RECORDS, previous.records);
        throw e;
      }
      return true;
    } catch (e) {
      if (e instanceof StorageFullError) throw e;
      console.error('Import error:', e);
      return false;
    }
  },
};
