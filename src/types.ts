/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  address: string;
  joinedDate: string;
  projectId?: string; // ID ของหัวข้อโครงการ (proj-1, proj-2, proj-3, proj-4)
}

export interface PlantType {
  id: string;
  name: string;
  category: 'fruit' | 'timber' | 'economic' | 'herb' | 'other';
  description: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  watershed: string;
  description: string;
  targetTrees: number;
  badgeColor: string;
  accentColor: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    code: 'PING-01',
    title: 'โครงการฟื้นฟูป่าต้นน้ำปิง-สบลอง ต.บ้านทับ อ.แม่แจ่ม จ.เชียงใหม่',
    watershed: 'ลุ่มน้ำปิง (เชียงใหม่)',
    description: 'ฟื้นฟูป่าต้นน้ำ เพิ่มพื้นที่สีเขียว ปรับระบบเกษตร',
    targetTrees: 6400,
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    accentColor: 'from-emerald-800 to-teal-900',
  },
  {
    id: 'proj-2',
    code: 'PING-02',
    title: 'โครงการฟื้นฟูป่าต้นน้ำปิง-แม่แฮใต้ ต.ปางหินฝน อ.แม่แจ่ม จ.เชียงใหม่',
    watershed: 'ลุ่มน้ำปิง (เชียงใหม่)',
    description: 'ฟื้นฟูป่าต้นน้ำ เพิ่มพื้นที่สีเขียว ลดการใช้สารเคมีบนป่าต้นน้ำ',
    targetTrees: 9200,
    badgeColor: 'bg-teal-100 text-teal-900 border-teal-300',
    accentColor: 'from-teal-800 to-cyan-900',
  },
  {
    id: 'proj-3',
    code: 'WANG-03',
    title: 'โครงการฟื้นฟูป่าต้นน้ำวัง-อ.เมืองปาน จ.ลำปาง',
    watershed: 'ลุ่มน้ำวัง (ลำปาง)',
    description: 'ปรับระบบเกษตร ลดพื้นที่การปลูกพืชเชิงเดี่ยว',
    targetTrees: 10500,
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    accentColor: 'from-amber-800 to-orange-900',
  },
  {
    id: 'proj-4',
    code: 'OTHER-04',
    title: 'โครงการอื่นๆ',
    watershed: '',
    description: 'โครงการสนับสนุนและปลูกป่าอื่นๆ ในพื้นที่เครือข่าย',
    targetTrees: 0,
    badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    accentColor: 'from-indigo-800 to-blue-900',
  },
];

export interface SpeciesCount {
  plantTypeId: string;
  distributedCount: number;
  remainingCount: number;
}

export interface PlantingRecord {
  id: string;
  farmerId: string;
  plantTypeId: string;
  plantTypeIds?: string[]; // รายการชนิดพันธุ์พืชภายในแปลง (รองรับหลายสายพันธุ์)
  speciesCounts?: SpeciesCount[]; // รายละเอียดจำนวนแจกและคงเหลือแยกตามสายพันธุ์พืช
  projectId?: string; // ID ของหัวข้อโครงการ (proj-1, proj-2, proj-3, proj-4)
  treeCount?: number; // kept for backward compatibility/graceful upgrades
  distributedCount: number; // จำนวนต้นไม้ที่ได้รับแจกรวม
  remainingCount: number; // จำนวนต้นไม้คงเหลือรวม
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null; // base64 string
  photos?: string[]; // Array of up to 5 base64 image strings
  plantingDate: string;
  notes: string;
  status: 'healthy' | 'growing' | 'needs_care' | 'critical';
}
