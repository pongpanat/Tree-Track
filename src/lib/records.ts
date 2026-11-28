/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Farmer, PlantType, PlantingRecord, PROJECTS } from '../types';

/** อัตราการรอด (%) ปัดเป็นจำนวนเต็ม — คืน 0 เมื่อไม่มีต้นไม้ที่ได้รับแจก */
export const survivalRate = (remaining: number, distributed: number): number =>
  distributed > 0 ? Math.round((remaining / distributed) * 100) : 0;

/** รายการ ID พันธุ์พืชของบันทึก (รองรับข้อมูลรุ่นเก่าที่มีพันธุ์เดียว) */
export const getRecordPlantTypeIds = (r: PlantingRecord): string[] =>
  r.plantTypeIds && r.plantTypeIds.length > 0 ? r.plantTypeIds : r.plantTypeId ? [r.plantTypeId] : [];

/** ตรวจสอบพิกัดภูมิศาสตร์ — คืนข้อความผิดพลาด หรือ null ถ้าถูกต้อง */
export const validateCoordinates = (lat: number | '', lng: number | ''): string | null => {
  if (lat === '' && lng === '') return null;
  if (lat === '' || lng === '') return 'กรุณาระบุทั้งละติจูดและลองจิจูด หรือเว้นว่างทั้งคู่';
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return 'ละติจูดต้องอยู่ระหว่าง -90 ถึง 90';
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return 'ลองจิจูดต้องอยู่ระหว่าง -180 ถึง 180';
  return null;
};

/**
 * เมื่อมีการลบพันธุ์พืช: นำพันธุ์นั้นออกจากบันทึกที่ปลูกหลายพันธุ์ และคำนวณยอดรวมใหม่
 * ลบทั้งบันทึกเฉพาะกรณีที่ไม่มีพันธุ์พืชอื่นเหลืออยู่ในแปลง
 */
export const removePlantTypeFromRecords = (records: PlantingRecord[], plantTypeId: string): PlantingRecord[] => {
  const result: PlantingRecord[] = [];
  for (const r of records) {
    const ids = getRecordPlantTypeIds(r);
    if (!ids.includes(plantTypeId)) {
      result.push(r);
      continue;
    }
    const remainingIds = ids.filter((id) => id !== plantTypeId);
    if (remainingIds.length === 0) continue; // ไม่มีพันธุ์อื่นเหลือ → ลบบันทึก

    const speciesCounts = r.speciesCounts?.filter((s) => s.plantTypeId !== plantTypeId);
    const hasCounts = speciesCounts && speciesCounts.length > 0;
    const distributedCount = hasCounts
      ? speciesCounts.reduce((sum, s) => sum + s.distributedCount, 0)
      : r.distributedCount;
    const remainingCount = hasCounts
      ? speciesCounts.reduce((sum, s) => sum + s.remainingCount, 0)
      : r.remainingCount;

    result.push({
      ...r,
      plantTypeId: remainingIds[0],
      plantTypeIds: remainingIds,
      speciesCounts,
      distributedCount,
      remainingCount,
      treeCount: remainingCount,
    });
  }
  return result;
};

const STATUS_LABELS: Record<PlantingRecord['status'], string> = {
  healthy: 'สมบูรณ์แข็งแรงดี',
  growing: 'กำลังเจริญเติบโต',
  needs_care: 'ต้องการการดูแล/บำรุง',
  critical: 'ทรุดโทรม/มีโรค/ต้องฟื้นฟูด่วน',
};

const csvCell = (value: string | number | null | undefined): string => {
  const s = value === null || value === undefined ? '' : String(value);
  // ป้องกัน CSV/Formula injection เมื่อเปิดใน Excel
  const safe = /^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** แปลงบันทึกการปลูกเป็น CSV (มี BOM เพื่อให้ Excel แสดงภาษาไทยถูกต้อง) */
export const recordsToCsv = (records: PlantingRecord[], farmers: Farmer[], plantTypes: PlantType[]): string => {
  const header = [
    'รหัสบันทึก',
    'โครงการ',
    'เกษตรกร',
    'เบอร์โทร',
    'พันธุ์พืช',
    'ได้รับแจก (ต้น)',
    'คงเหลือ (ต้น)',
    'อัตรารอด (%)',
    'ละติจูด',
    'ลองจิจูด',
    'วันที่ปลูก',
    'สถานะแปลง',
    'จำนวนรูป',
    'หมายเหตุ',
  ];
  const rows = records.map((r) => {
    const farmer = farmers.find((f) => f.id === r.farmerId);
    const project = PROJECTS.find((p) => p.id === r.projectId);
    const plants = getRecordPlantTypeIds(r)
      .map((id) => {
        const name = plantTypes.find((t) => t.id === id)?.name ?? id;
        const c = r.speciesCounts?.find((s) => s.plantTypeId === id);
        return c ? `${name} (${c.remainingCount}/${c.distributedCount})` : name;
      })
      .join('; ');
    const photoCount = r.photos?.length ?? (r.photoUrl ? 1 : 0);
    return [
      r.id,
      project?.code ?? '',
      farmer?.name ?? '',
      farmer?.phone ?? '',
      plants,
      r.distributedCount,
      r.remainingCount,
      survivalRate(r.remainingCount, r.distributedCount),
      r.latitude,
      r.longitude,
      r.plantingDate,
      STATUS_LABELS[r.status] ?? r.status,
      photoCount,
      r.notes,
    ].map(csvCell);
  });
  return '﻿' + [header.map(csvCell), ...rows].map((row) => row.join(',')).join('\r\n');
};
