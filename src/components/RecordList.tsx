/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PlantingRecord, Farmer, PlantType } from '../types';
import { CATEGORIES } from './PlantTypeManager';
import { PLOT_STATUSES } from './RecordForm';
import { recordsToCsv } from '../lib/records';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Layers,
  ExternalLink,
  ChevronRight,
  Trash2,
  AlertCircle,
  Eye,
  X,
  Pencil,
  Camera,
  FileSpreadsheet,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RecordListProps {
  records: PlantingRecord[];
  farmers: Farmer[];
  plantTypes: PlantType[];
  onDeleteRecord: (id: string) => void;
  onEditRecord: (record: PlantingRecord) => void;
}

export default function RecordList({
  records,
  farmers,
  plantTypes,
  onDeleteRecord,
  onEditRecord,
}: RecordListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFarmerId, setSelectedFarmerId] = useState('');
  const [selectedPlantTypeId, setSelectedPlantTypeId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Selected record for details modal
  const [selectedRecord, setSelectedRecord] = useState<PlantingRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<PlantingRecord | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const getFarmerName = (id: string) => {
    return farmers.find((f) => f.id === id)?.name || 'ไม่ทราบชื่อเกษตรกร';
  };

  const getPlantTypesForRecord = (record: PlantingRecord): PlantType[] => {
    const ids = record.plantTypeIds && record.plantTypeIds.length > 0
      ? record.plantTypeIds
      : record.plantTypeId
      ? [record.plantTypeId]
      : [];
    return ids.map((id) => plantTypes.find((t) => t.id === id)).filter((t): t is PlantType => Boolean(t));
  };

  const filteredRecords = records.filter((r) => {
    const farmerName = getFarmerName(r.farmerId).toLowerCase();
    const recordPlants = getPlantTypesForRecord(r);
    const plantNamesCombined = recordPlants.map((p) => p.name.toLowerCase()).join(' ');

    const matchSearch =
      farmerName.includes(searchTerm.toLowerCase()) ||
      plantNamesCombined.includes(searchTerm.toLowerCase()) ||
      (r.notes && r.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchFarmer = selectedFarmerId === '' || r.farmerId === selectedFarmerId;
    const matchPlant =
      selectedPlantTypeId === '' ||
      (r.plantTypeIds && r.plantTypeIds.length > 0
        ? r.plantTypeIds.includes(selectedPlantTypeId)
        : r.plantTypeId === selectedPlantTypeId);
    const matchStatus = selectedStatus === '' || r.status === selectedStatus;

    return matchSearch && matchFarmer && matchPlant && matchStatus;
  });

  const handleExportCsv = () => {
    const csv = recordsToCsv(filteredRecords, farmers, plantTypes);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `tree_planting_records_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const getGoogleMapsLink = (lat: number | null, lon: number | null) => {
    if (lat === null || lon === null) return '#';
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  };

  const getStatusBadge = (status: PlantingRecord['status']) => {
    const s = PLOT_STATUSES.find((x) => x.value === status);
    return s ? (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${s.color}`}>
        {s.label}
      </span>
    ) : null;
  };

  return (
    <div className="space-y-6" id="record-list-root">
      {/* Header */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold font-serif text-artistic-forest tracking-normal leading-normal">บันทึกข้อมูลการปลูกพืช</h2>
          <p className="text-sm text-artistic-dark/60 font-medium mt-2 leading-relaxed">ข้อมูลสำรวจพื้นที่ พิกัดระบุแปลง จำนวนต้นไม้ และภาพถ่ายจริงในพื้นที่</p>
        </div>
        <button
          onClick={handleExportCsv}
          disabled={filteredRecords.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-xs rounded-full shadow-xs transition-colors self-start sm:self-auto disabled:opacity-40"
          title="ส่งออกรายการที่แสดงอยู่เป็นไฟล์ CSV (เปิดด้วย Excel ได้)"
        >
          <FileSpreadsheet className="w-4 h-4" />
          ส่งออก Excel (CSV) {filteredRecords.length} รายการ
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-artistic-workspace rounded-[28px] border border-artistic-border p-5 shadow-xs space-y-4 mt-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาตามชื่อเกษตรกร, ชนิดพืช หรือข้อความบันทึก..."
            className="w-full pl-10 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest text-sm font-sans shadow-xs transition-all"
          />
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Farmer select */}
          <div className="flex items-center gap-1.5 bg-artistic-bg px-3.5 py-2 rounded-xl border border-artistic-border shadow-xs">
            <Filter className="w-3.5 h-3.5 text-artistic-olive shrink-0" />
            <select
              value={selectedFarmerId}
              onChange={(e) => setSelectedFarmerId(e.target.value)}
              className="w-full bg-transparent text-xs text-artistic-dark/80 focus:outline-hidden font-medium appearance-none"
            >
              <option value="">ทั้งหมด: เกษตรกร</option>
              {farmers.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Plant select */}
          <div className="flex items-center gap-1.5 bg-artistic-bg px-3.5 py-2 rounded-xl border border-artistic-border shadow-xs">
            <Layers className="w-3.5 h-3.5 text-artistic-olive shrink-0" />
            <select
              value={selectedPlantTypeId}
              onChange={(e) => setSelectedPlantTypeId(e.target.value)}
              className="w-full bg-transparent text-xs text-artistic-dark/80 focus:outline-hidden font-medium appearance-none"
            >
              <option value="">ทั้งหมด: ชนิดพืช</option>
              {plantTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status select */}
          <div className="flex items-center gap-1.5 bg-artistic-bg px-3.5 py-2 rounded-xl border border-artistic-border shadow-xs">
            <AlertCircle className="w-3.5 h-3.5 text-artistic-olive shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent text-xs text-artistic-dark/80 focus:outline-hidden font-medium appearance-none"
            >
              <option value="">ทั้งหมด: อัตราการรอด</option>
              {PLOT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Records Listing */}
      <div className="bg-artistic-workspace rounded-[28px] border border-artistic-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-artistic-border bg-artistic-bg/50">
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider">เกษตรกร</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider">พืชที่ปลูก</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider text-right">คงเหลือ / ได้รับแจก (ต้น)</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider">พิกัดแปลง</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider">อัตราการรอด</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider">วันที่ปลูก</th>
                <th className="p-4.5 text-xs font-bold font-serif text-artistic-forest uppercase tracking-wider text-center">รูปแปลง / จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-artistic-border/70 text-artistic-dark/90 text-sm">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => {
                  return (
                    <tr key={record.id} className="hover:bg-artistic-sage/10 transition-colors">
                      {/* Farmer name */}
                      <td className="p-4.5">
                        <div className="font-bold font-serif text-artistic-dark">{getFarmerName(record.farmerId)}</div>
                      </td>

                      {/* Plant Name and Category */}
                      <td className="p-4.5">
                        {(() => {
                          const recordPlants = getPlantTypesForRecord(record);
                          if (recordPlants.length === 0) {
                            return <span className="text-artistic-dark/45 font-medium">ไม่ทราบสายพันธุ์</span>;
                          }
                          return (
                            <div className="flex flex-col gap-1 max-w-[220px]">
                              <span className="font-bold text-artistic-dark leading-snug">
                                {recordPlants.map((p) => p.name).join(', ')}
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {recordPlants.map((p) => (
                                  <span
                                    key={p.id}
                                    className="text-[9px] font-bold text-artistic-forest bg-artistic-sage/40 border border-artistic-forest/20 px-1.5 py-0.5 rounded-md"
                                  >
                                    {p.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Number of Trees */}
                      <td className="p-4.5 text-right text-xs font-medium text-artistic-dark">
                        <span className="font-serif font-bold text-sm text-artistic-forest">{record.remainingCount}</span>
                        <span className="text-artistic-dark/45 mx-1">/</span>
                        <span className="text-artistic-dark/60">{record.distributedCount}</span>
                      </td>

                      {/* Location Map Pin */}
                      <td className="p-4.5">
                        {record.latitude !== null && record.longitude !== null ? (
                          <a
                            href={getGoogleMapsLink(record.latitude, record.longitude)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-artistic-bg hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest text-xs rounded-full transition-colors font-mono font-semibold"
                          >
                            <MapPin className="w-3.5 h-3.5 text-artistic-olive" />
                            {record.latitude.toFixed(4)}, {record.longitude.toFixed(4)}
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <span className="text-xs text-artistic-dark/45 font-medium">ไม่ได้ระบุพิกัด</span>
                        )}
                      </td>

                      {/* Status badge / Survival rate */}
                      <td className="p-4.5">
                        {(() => {
                          const survivalRate = record.distributedCount > 0 
                            ? Math.round((record.remainingCount / record.distributedCount) * 100) 
                            : 0;
                          return (
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-artistic-border/40 h-2 rounded-full overflow-hidden hidden sm:block">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    survivalRate >= 80 ? 'bg-emerald-600' : survivalRate >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${survivalRate}%` }}
                                />
                              </div>
                              <span className={`text-xs font-bold font-serif ${
                                survivalRate >= 80 ? 'text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full' : 
                                survivalRate >= 50 ? 'text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full' : 
                                'text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full'
                              }`}>
                                {survivalRate}%
                              </span>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Planting Date */}
                      <td className="p-4.5 text-xs font-mono font-medium text-artistic-dark/60">
                        {new Date(record.plantingDate).toLocaleDateString('th-TH', {
                          year: '2-digit',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>

                      {/* Photo / Actions */}
                      <td className="p-4.5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedRecord(record);
                              setActivePhotoIndex(0);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-artistic-bg border border-artistic-border hover:bg-artistic-sage/20 text-artistic-forest rounded-full transition-colors shadow-2xs font-mono text-xs font-bold"
                            title="ดูรายละเอียด"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {(() => {
                              const pCount = record.photos && record.photos.length > 0
                                ? record.photos.length
                                : record.photoUrl ? 1 : 0;
                              return pCount > 0 ? (
                                <span className="inline-flex items-center gap-0.5 text-[10px] text-artistic-olive">
                                  <Camera className="w-3 h-3" />
                                  {pCount}
                                </span>
                              ) : null;
                            })()}
                          </button>
                          <button
                            onClick={() => onEditRecord(record)}
                            className="inline-flex items-center justify-center p-2 bg-artistic-bg border border-artistic-border hover:bg-artistic-olive/20 text-artistic-forest rounded-full transition-colors shadow-2xs"
                            title="แก้ไขข้อมูล"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingRecord(record)}
                            className="inline-flex items-center justify-center p-2 bg-artistic-bg border border-artistic-border hover:bg-rose-50 text-artistic-forest hover:text-rose-600 rounded-full transition-colors shadow-2xs"
                            title="ลบบันทึก"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-artistic-dark/45 font-medium">
                    <Layers className="w-12 h-12 text-artistic-olive/40 mx-auto mb-3" />
                    ไม่พบข้อมูลการบันทึกการปลูกต้นไม้ตามเงื่อนไขที่ระบุ
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record details Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 bg-artistic-forest/30 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-artistic-bg rounded-[32px] overflow-hidden shadow-2xl max-w-2xl w-full border border-artistic-border relative"
            >
              {/* Modal header */}
              <div className="bg-artistic-workspace border-b border-artistic-border p-5 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-artistic-forest/60 uppercase tracking-widest">
                    รายละเอียดบันทึกรหัส: {selectedRecord.id}
                  </span>
                  <h3 className="text-lg font-bold font-serif text-artistic-forest mt-0.5">
                    แปลงปลูกพืชของ {getFarmerName(selectedRecord.farmerId)}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 bg-artistic-bg border border-artistic-border hover:bg-artistic-sage/20 text-artistic-forest rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal body */}
              {(() => {
                const recordPhotos = selectedRecord.photos && selectedRecord.photos.length > 0
                  ? selectedRecord.photos
                  : selectedRecord.photoUrl ? [selectedRecord.photoUrl] : [];
                const currentPhoto = recordPhotos[activePhotoIndex] || recordPhotos[0] || null;

                return (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[80vh] overflow-y-auto">
                    {/* Photo space */}
                    <div className="flex flex-col gap-3">
                      <div className="w-full aspect-4/3 bg-artistic-workspace rounded-[24px] border border-artistic-border overflow-hidden flex items-center justify-center relative shadow-inner">
                        {currentPhoto ? (
                          <>
                            <img
                              src={currentPhoto}
                              alt="Captured plot"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            {recordPhotos.length > 1 && (
                              <span className="absolute top-3 left-3 bg-artistic-forest/80 text-artistic-bg text-xs font-mono font-bold px-2 py-0.5 rounded-full backdrop-blur-xs border border-white/20">
                                {activePhotoIndex + 1} / {recordPhotos.length}
                              </span>
                            )}
                          </>
                        ) : (
                          <div className="text-center p-6 text-artistic-dark/45">
                            <AlertCircle className="w-10 h-10 mx-auto text-artistic-olive mb-2" />
                            <span className="text-xs font-semibold">ไม่มีรูปภาพประกอบแปลงปลูก</span>
                          </div>
                        )}
                      </div>

                      {/* Thumbnail selector for up to 5 photos */}
                      {recordPhotos.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {recordPhotos.map((pUrl, pIdx) => (
                            <button
                              key={pIdx}
                              onClick={() => setActivePhotoIndex(pIdx)}
                              className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                                activePhotoIndex === pIdx
                                  ? 'border-artistic-forest ring-2 ring-artistic-forest/20 scale-105 shadow-xs'
                                  : 'border-artistic-border opacity-60 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={pUrl}
                                alt={`Thumbnail ${pIdx + 1}`}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {selectedRecord.latitude !== null && selectedRecord.longitude !== null && (
                        <a
                          href={getGoogleMapsLink(selectedRecord.latitude, selectedRecord.longitude)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-artistic-olive hover:bg-artistic-olive/95 text-artistic-dark font-bold text-xs rounded-full transition-all border border-artistic-forest/10 shadow-xs"
                        >
                          <MapPin className="w-4 h-4 text-artistic-dark/70" />
                          เปิดดูพิกัดบนแผนที่ Google Maps
                          <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                {/* Info parameters */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">
                      สายพันธุ์พืชที่ปลูกและรายละเอียดจำนวนต้นไม้ ({getPlantTypesForRecord(selectedRecord).length} ชนิดพันธุ์)
                    </h4>
                    <div className="space-y-1.5 mt-2">
                      {getPlantTypesForRecord(selectedRecord).map((plant) => {
                        const speciesCount = selectedRecord.speciesCounts?.find((s) => s.plantTypeId === plant.id);
                        const dist = speciesCount ? speciesCount.distributedCount : null;
                        const rem = speciesCount ? speciesCount.remainingCount : null;
                        const rate = dist && dist > 0 && rem !== null ? Math.round((rem / dist) * 100) : null;

                        return (
                          <div
                            key={plant.id}
                            className="bg-artistic-sage/20 p-2.5 rounded-xl border border-artistic-forest/15 flex items-center justify-between text-xs"
                          >
                            <div className="flex flex-col">
                              <span className="font-bold font-serif text-artistic-forest">{plant.name}</span>
                              <span className="text-[9px] text-artistic-dark/60">
                                {CATEGORIES[plant.category]?.label || 'อื่นๆ'}
                              </span>
                            </div>
                            {dist !== null && rem !== null ? (
                              <div className="text-right">
                                <span className="font-bold text-artistic-forest">{rem}</span>
                                <span className="text-artistic-dark/40 mx-1">/</span>
                                <span className="text-artistic-dark/70">{dist} ต้น</span>
                                {rate !== null && (
                                  <span className="ml-2 text-[10px] font-bold text-emerald-800 bg-emerald-100/60 px-1.5 py-0.5 rounded-md">
                                    รอด {rate}%
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] font-semibold text-artistic-dark/50">ไม่ได้ระบุแยกจำนวน</span>
                            )}
                          </div>
                        );
                      })}
                      {getPlantTypesForRecord(selectedRecord).length === 0 && (
                        <span className="text-sm font-bold text-artistic-forest">ไม่ทราบสายพันธุ์</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">จำนวนคงเหลือ / ได้รับแจก</h4>
                      <p className="text-lg font-bold font-serif text-artistic-dark mt-0.5">
                        <span className="text-artistic-forest font-bold">{selectedRecord.remainingCount}</span>
                        <span className="text-artistic-dark/45 mx-1">/</span>
                        <span className="text-artistic-dark/70 font-medium text-sm">{selectedRecord.distributedCount}</span>
                        <span className="text-xs font-medium text-artistic-dark/60 ml-1">ต้น</span>
                      </p>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">วันที่ปลูก</h4>
                      <p className="text-sm font-bold text-artistic-dark/80 mt-1 flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-artistic-olive" />
                        {new Date(selectedRecord.plantingDate).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">อัตราการรอด</h4>
                    <div className="mt-2 flex items-center gap-3">
                      {(() => {
                        const survivalRate = selectedRecord.distributedCount > 0 
                          ? Math.round((selectedRecord.remainingCount / selectedRecord.distributedCount) * 100) 
                          : 0;
                        return (
                          <>
                            <div className="w-full max-w-[120px] bg-artistic-border/40 h-3 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  survivalRate >= 80 ? 'bg-emerald-600' : survivalRate >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                style={{ width: `${survivalRate}%` }}
                              />
                            </div>
                            <span className={`text-sm font-extrabold font-serif px-3 py-1 rounded-full border ${
                              survivalRate >= 80 ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : 
                              survivalRate >= 50 ? 'text-amber-800 bg-amber-50 border-amber-200' : 
                              'text-rose-800 bg-rose-50 border-rose-200'
                            }`}>
                              {survivalRate}%
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">พิกัดทางภูมิศาสตร์</h4>
                    <p className="text-xs font-mono font-medium text-artistic-dark/70 mt-1 bg-artistic-workspace px-3 py-1.5 border border-artistic-border rounded-xl">
                      {selectedRecord.latitude !== null && selectedRecord.longitude !== null
                        ? `LAT: ${selectedRecord.latitude.toFixed(6)} / LON: ${selectedRecord.longitude.toFixed(6)}`
                        : 'ไม่ได้ลงทะเบียนพิกัดภูมิศาสตร์'}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider">บันทึกเพิ่มเติม</h4>
                    <p className="text-xs text-artistic-dark/80 leading-relaxed bg-artistic-workspace border border-artistic-border rounded-xl p-3 mt-1 italic font-medium">
                      {selectedRecord.notes || 'ไม่มีบันทึกเพิ่มเติม'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

              {/* Modal footer */}
              <div className="bg-artistic-workspace border-t border-artistic-border p-4 flex items-center justify-between">
                <button
                  onClick={() => setDeletingRecord(selectedRecord)}
                  className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-full transition-colors inline-flex items-center gap-1.5 border border-rose-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  ลบบันทึก
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onEditRecord(selectedRecord);
                      setSelectedRecord(null);
                    }}
                    className="px-5 py-2.5 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-xs rounded-full transition-colors inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    แก้ไขข้อมูล
                  </button>
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="px-5 py-2.5 bg-artistic-bg hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest font-bold text-xs rounded-full transition-colors"
                  >
                    ปิดหน้าต่าง
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingRecord && (
          <div className="fixed inset-0 bg-artistic-dark/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-artistic-bg rounded-[32px] p-6 shadow-2xl border border-artistic-border max-w-md w-full space-y-5"
            >
              <div className="flex items-center gap-3 text-rose-600">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif text-artistic-dark">ยืนยันการลบบันทึกการปลูก</h3>
                  <p className="text-xs text-artistic-dark/60 font-medium">ข้อมูลนี้จะถูกลบถาวรและไม่สามารถย้อนกลับได้</p>
                </div>
              </div>

              <div className="bg-artistic-workspace p-4 rounded-2xl border border-artistic-border space-y-2 text-xs font-medium text-artistic-dark/80">
                <div>
                  <span className="text-artistic-dark/50">เกษตรกร:</span>{' '}
                  <strong className="text-artistic-forest font-serif">{getFarmerName(deletingRecord.farmerId)}</strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">พันธุ์พืช:</span>{' '}
                  <strong className="text-artistic-forest">
                    {getPlantTypesForRecord(deletingRecord).map((p) => p.name).join(', ') || 'ไม่ทราบสายพันธุ์'}
                  </strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">จำนวนคงเหลือ / ได้รับแจก:</span>{' '}
                  <strong>{deletingRecord.remainingCount} / {deletingRecord.distributedCount} ต้น</strong>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeletingRecord(null)}
                  className="px-5 py-2.5 bg-artistic-workspace hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest text-xs font-bold rounded-full transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    onDeleteRecord(deletingRecord.id);
                    if (selectedRecord?.id === deletingRecord.id) {
                      setSelectedRecord(null);
                    }
                    setDeletingRecord(null);
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-full shadow-xs transition-colors"
                >
                  ยืนยันลบบันทึก
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
