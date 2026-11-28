/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Farmer, PlantType, PlantingRecord, SpeciesCount, PROJECTS } from '../types';
import { CATEGORIES } from './PlantTypeManager';
import { compressImage } from '../lib/image';
import { validateCoordinates } from '../lib/records';
import {
  TreeDeciduous,
  User,
  Leaf,
  Navigation,
  Camera,
  Calendar,
  AlertCircle,
  FileText,
  Loader2,
  Trash2,
  CheckCircle,
  Upload,
  FolderKanban,
  Check,
  Plus,
  ImageIcon,
} from 'lucide-react';
import { motion } from 'motion/react';

interface RecordFormProps {
  farmers: Farmer[];
  plantTypes: PlantType[];
  onSubmitRecord: (record: Omit<PlantingRecord, 'id'>) => void;
  onUpdateRecord?: (record: PlantingRecord) => void;
  editingRecord?: PlantingRecord | null;
  onCancel: () => void;
}

const PLOT_STATUSES = [
  { value: 'healthy', label: 'สมบูรณ์แข็งแรงดี', color: 'text-emerald-800 bg-emerald-50 border-emerald-300 font-serif' },
  { value: 'growing', label: 'กำลังเจริญเติบโต', color: 'text-blue-800 bg-blue-50 border-blue-300 font-serif' },
  { value: 'needs_care', label: 'ต้องการการดูแล/บำรุง', color: 'text-amber-800 bg-amber-50 border-amber-300 font-serif' },
  { value: 'critical', label: 'ทรุดโทรม/มีโรค/ต้องฟื้นฟูด่วน', color: 'text-rose-800 bg-rose-50 border-rose-300 font-serif' },
];

export default function RecordForm({
  farmers,
  plantTypes,
  onSubmitRecord,
  onUpdateRecord,
  editingRecord,
  onCancel,
}: RecordFormProps) {
  const [selectedFarmerId, setSelectedFarmerId] = useState(editingRecord ? editingRecord.farmerId : '');
  
  // Multi-select plant species state
  const initialPlantTypeIds = editingRecord
    ? editingRecord.plantTypeIds && editingRecord.plantTypeIds.length > 0
      ? editingRecord.plantTypeIds
      : editingRecord.plantTypeId
      ? [editingRecord.plantTypeId]
      : []
    : [];
  const [selectedPlantTypeIds, setSelectedPlantTypeIds] = useState<string[]>(initialPlantTypeIds);

  type SpeciesCountItem = { distributedCount: number | ''; remainingCount: number | '' };

  const buildInitialSpeciesCounts = (): Record<string, SpeciesCountItem> => {
    const map: Record<string, SpeciesCountItem> = {};
    if (editingRecord?.speciesCounts && editingRecord.speciesCounts.length > 0) {
      editingRecord.speciesCounts.forEach((s) => {
        map[s.plantTypeId] = {
          distributedCount: s.distributedCount,
          remainingCount: s.remainingCount,
        };
      });
    } else if (editingRecord && initialPlantTypeIds.length > 0) {
      if (initialPlantTypeIds.length === 1) {
        map[initialPlantTypeIds[0]] = {
          distributedCount: editingRecord.distributedCount,
          remainingCount: editingRecord.remainingCount,
        };
      } else {
        const perDist = Math.floor(editingRecord.distributedCount / initialPlantTypeIds.length);
        const perRem = Math.floor(editingRecord.remainingCount / initialPlantTypeIds.length);
        initialPlantTypeIds.forEach((id) => {
          map[id] = { distributedCount: perDist, remainingCount: perRem };
        });
      }
    }
    return map;
  };

  const [speciesCountsMap, setSpeciesCountsMap] = useState<Record<string, SpeciesCountItem>>(buildInitialSpeciesCounts);

  const [selectedProjectId, setSelectedProjectId] = useState(editingRecord ? (editingRecord.projectId || 'proj-1') : 'proj-1');
  const [latitude, setLatitude] = useState<number | ''>(editingRecord && editingRecord.latitude !== null ? editingRecord.latitude : '');
  const [longitude, setLongitude] = useState<number | ''>(editingRecord && editingRecord.longitude !== null ? editingRecord.longitude : '');
  
  // Photos state (up to 5 photos)
  const initialPhotos = editingRecord
    ? editingRecord.photos && editingRecord.photos.length > 0
      ? editingRecord.photos
      : editingRecord.photoUrl
      ? [editingRecord.photoUrl]
      : []
    : [];
  const [photos, setPhotos] = useState<string[]>(initialPhotos);
  const [plantingDate, setPlantingDate] = useState(editingRecord ? editingRecord.plantingDate : new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState(editingRecord ? editingRecord.notes : '');
  const [status, setStatus] = useState<PlantingRecord['status']>(editingRecord ? editingRecord.status : 'growing');

  // Interactive states
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const togglePlantType = (id: string) => {
    if (selectedPlantTypeIds.includes(id)) {
      setSelectedPlantTypeIds(selectedPlantTypeIds.filter((item) => item !== id));
    } else {
      setSelectedPlantTypeIds([...selectedPlantTypeIds, id]);
      if (!speciesCountsMap[id]) {
        setSpeciesCountsMap((prev) => ({
          ...prev,
          [id]: { distributedCount: '', remainingCount: '' },
        }));
      }
    }
  };

  const handleSelectAllPlants = () => {
    const allIds = plantTypes.map((p) => p.id);
    setSelectedPlantTypeIds(allIds);
    setSpeciesCountsMap((prev) => {
      const next = { ...prev };
      allIds.forEach((id) => {
        if (!next[id]) {
          next[id] = { distributedCount: '', remainingCount: '' };
        }
      });
      return next;
    });
  };

  const handleClearAllPlants = () => {
    setSelectedPlantTypeIds([]);
  };

  const updateSpeciesCount = (
    id: string,
    field: 'distributedCount' | 'remainingCount',
    value: number | ''
  ) => {
    setSpeciesCountsMap((prev) => ({
      ...prev,
      [id]: {
        distributedCount: field === 'distributedCount' ? value : prev[id]?.distributedCount ?? '',
        remainingCount: field === 'remainingCount' ? value : prev[id]?.remainingCount ?? '',
      },
    }));
  };

  // Calculations across selected species
  const totalDistributed = selectedPlantTypeIds.reduce((sum, id) => {
    const val = speciesCountsMap[id]?.distributedCount;
    return sum + (typeof val === 'number' && val > 0 ? val : 0);
  }, 0);

  const totalRemaining = selectedPlantTypeIds.reduce((sum, id) => {
    const val = speciesCountsMap[id]?.remainingCount;
    return sum + (typeof val === 'number' && val >= 0 ? val : 0);
  }, 0);

  // Get current browser GPS location
  const handleGetCurrentLocation = () => {
    setIsGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('เบราว์เซอร์ของคุณไม่สนับสนุนการดึงพิกัด GPS');
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(Number(position.coords.latitude.toFixed(6)));
        setLongitude(Number(position.coords.longitude.toFixed(6)));
        setIsGettingLocation(false);
      },
      (error) => {
        console.error('GPS Geolocation Error:', error);
        let errorMsg = 'ไม่สามารถดึงพิกัดได้ ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMsg += 'กรุณาอนุญาตสิทธิ์เข้าถึงพิกัด (Location) ในการตั้งค่าเบราว์เซอร์ของคุณ';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg += 'ไม่สามารถระบุพิกัดที่ตั้งของคุณในขณะนี้ได้';
            break;
          case error.TIMEOUT:
            errorMsg += 'การค้นหาพิกัดหมดเวลา ลองใหม่อีกครั้ง';
            break;
          default:
            errorMsg += 'เกิดข้อผิดพลาดในการดึงตำแหน่งที่ตั้ง';
        }
        setLocationError(errorMsg);
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  // Handle image capture or upload (supports up to 5 photos)
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (photos.length >= 5) {
      setPhotoError('คุณเพิ่มรูปภาพครบจำนวนสูงสุด 5 ภาพแล้ว');
      return;
    }

    setIsProcessingPhoto(true);
    setPhotoError(null);

    try {
      const availableSlots = 5 - photos.length;
      const filesToProcess = files.slice(0, availableSlots);

      if (files.length > availableSlots) {
        setPhotoError(`สามารถเพิ่มได้อีกเพียง ${availableSlots} ภาพเท่านั้น (รวมสูงสุด 5 ภาพ)`);
      }

      const compressedBase64Array: string[] = [];
      for (const file of filesToProcess) {
        const compressed = await compressImage(file as File, 640, 480, 0.75);
        compressedBase64Array.push(compressed);
      }

      setPhotos((prev) => [...prev, ...compressedBase64Array].slice(0, 5));
    } catch (err) {
      console.error('Image compression error:', err);
      setPhotoError('ไม่สามารถประมวลผลรูปภาพได้ กรุณาลองใช้รูปภาพอื่น');
    } finally {
      setIsProcessingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFarmerId) {
      alert('กรุณาเลือกเกษตรกร');
      return;
    }
    if (selectedPlantTypeIds.length === 0) {
      alert('กรุณาเลือกสายพันธุ์พืชอย่างน้อย 1 ชนิด');
      return;
    }

    const coordError = validateCoordinates(latitude, longitude);
    if (coordError) {
      setLocationError(coordError);
      alert(coordError);
      return;
    }

    // Validate per-species counts
    for (const id of selectedPlantTypeIds) {
      const plantName = plantTypes.find((p) => p.id === id)?.name || 'สายพันธุ์พืช';
      const dist = speciesCountsMap[id]?.distributedCount;
      const rem = speciesCountsMap[id]?.remainingCount;

      if (dist === '' || typeof dist !== 'number' || dist <= 0) {
        alert(`กรุณาระบุจำนวนต้นไม้ที่ได้รับแจกของ "${plantName}" ให้ถูกต้อง (มากกว่า 0 ต้น)`);
        return;
      }
      if (rem === '' || typeof rem !== 'number' || rem < 0) {
        alert(`กรุณาระบุจำนวนต้นไม้คงเหลือของ "${plantName}" ให้ถูกต้อง`);
        return;
      }
      if (rem > dist) {
        alert(`จำนวนคงเหลือของ "${plantName}" (${rem} ต้น) ต้องไม่เกินจำนวนที่ได้รับแจก (${dist} ต้น)`);
        return;
      }
    }

    const speciesCountsList: SpeciesCount[] = selectedPlantTypeIds.map((id) => ({
      plantTypeId: id,
      distributedCount: Number(speciesCountsMap[id]?.distributedCount || 0),
      remainingCount: Number(speciesCountsMap[id]?.remainingCount || 0),
    }));

    const firstPhoto = photos.length > 0 ? photos[0] : null;
    const primaryPlantTypeId = selectedPlantTypeIds[0] || '';

    const payload = {
      farmerId: selectedFarmerId,
      plantTypeId: primaryPlantTypeId,
      plantTypeIds: selectedPlantTypeIds,
      speciesCounts: speciesCountsList,
      projectId: selectedProjectId,
      treeCount: totalRemaining, // for structural backward compatibility
      distributedCount: totalDistributed,
      remainingCount: totalRemaining,
      latitude: latitude !== '' ? Number(latitude) : null,
      longitude: longitude !== '' ? Number(longitude) : null,
      photoUrl: firstPhoto,
      photos,
      plantingDate,
      notes,
      status,
    };

    if (editingRecord && onUpdateRecord) {
      onUpdateRecord({ id: editingRecord.id, ...payload });
    } else {
      onSubmitRecord(payload);
    }
  };

  return (
    <div className="bg-artistic-workspace rounded-[28px] border border-artistic-border p-6 shadow-xs max-w-3xl mx-auto" id="record-form-root">
      <div className="flex items-center gap-3 mb-6 border-b border-artistic-border pb-4">
        <div className="w-10 h-10 rounded-xl bg-artistic-sage/40 text-artistic-forest flex items-center justify-center shadow-2xs">
          <TreeDeciduous className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold font-serif text-artistic-forest">
            {editingRecord ? 'แก้ไขข้อมูลการปลูกพืช' : 'บันทึกข้อมูลการปลูกพืชใหม่'}
          </h2>
          <p className="text-xs text-artistic-dark/60 font-medium">
            {editingRecord ? 'ปรับปรุงพิกัด รูปภาพแปลง สายพันธุ์พืช และระบุจำนวนต้นไม้ให้เป็นปัจจุบัน' : 'บันทึกพิกัด ถ่ายภาพแปลง และเลือกสายพันธุ์พืชที่ปลูกภายในแปลง'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Project Topic Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider flex items-center gap-1.5 font-serif">
            <FolderKanban className="w-3.5 h-3.5 text-artistic-olive" />
            หัวข้อโครงการ <span className="text-rose-500">*</span>
          </label>
          <select
            required
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full px-3.5 py-3 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-medium transition-all shadow-2xs font-serif font-bold"
          >
            {PROJECTS.map((proj) => (
              <option key={proj.id} value={proj.id}>
                [{proj.code}] {proj.title} ({proj.watershed})
              </option>
            ))}
          </select>
        </div>

        {/* Farmer Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider flex items-center gap-1.5 font-serif">
            <User className="w-3.5 h-3.5 text-artistic-olive" />
            เลือกเกษตรกรเจ้าของแปลง <span className="text-rose-500">*</span>
          </label>
          <select
            required
            value={selectedFarmerId}
            onChange={(e) => setSelectedFarmerId(e.target.value)}
            className="w-full px-3.5 py-3 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-medium transition-all shadow-2xs"
          >
            <option value="">-- เลือกเกษตรกร --</option>
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.phone || 'ไม่มีเบอร์โทร'})
              </option>
            ))}
          </select>
        </div>

        {/* Multi-Select Plant Species Section */}
        <div className="space-y-2 bg-artistic-bg rounded-[24px] p-5 border border-artistic-border shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-artistic-border/60 pb-3">
            <div>
              <label className="text-xs font-bold text-artistic-forest uppercase tracking-wider flex items-center gap-1.5 font-serif">
                <Leaf className="w-4 h-4 text-artistic-forest" />
                สายพันธุ์พืชที่ปลูกภายในแปลง <span className="text-rose-500">*</span>
              </label>
              <p className="text-[11px] text-artistic-dark/60 font-medium mt-0.5">
                เกษตรกร 1 ราย สามารถเลือกพันธุ์พืชในแปลงเดียวกันได้หลายชนิด
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-serif text-artistic-forest bg-artistic-sage/40 border border-artistic-forest/20 px-3 py-1 rounded-full">
                เลือกแล้ว {selectedPlantTypeIds.length} ชนิด
              </span>
              <button
                type="button"
                onClick={handleSelectAllPlants}
                className="text-[11px] font-bold text-artistic-forest hover:underline cursor-pointer"
              >
                เลือกทั้งหมด
              </button>
              <span className="text-artistic-dark/30">|</span>
              <button
                type="button"
                onClick={handleClearAllPlants}
                className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
              >
                ล้างที่เลือก
              </button>
            </div>
          </div>

          {/* Plant Types Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-2">
            {plantTypes.map((t) => {
              const isSelected = selectedPlantTypeIds.includes(t.id);
              const categoryLabel = CATEGORIES[t.category]?.label || 'อื่นๆ';
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => togglePlantType(t.id)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-artistic-sage/30 border-artistic-forest shadow-2xs ring-1 ring-artistic-forest/30'
                      : 'bg-artistic-workspace border-artistic-border hover:bg-artistic-sage/10 text-artistic-dark/80'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isSelected
                        ? 'bg-artistic-forest border-artistic-forest text-artistic-bg'
                        : 'border-artistic-border bg-artistic-bg'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold font-serif text-artistic-forest truncate">{t.name}</div>
                    <div className="text-[10px] font-medium text-artistic-dark/50 mt-0.5">{categoryLabel}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedPlantTypeIds.length === 0 && (
            <div className="text-xs text-rose-600 font-bold flex items-center gap-1.5 pt-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              กรุณาคลิกเลือกสายพันธุ์พืชอย่างน้อย 1 ชนิดสำหรับแปลงเกษตรกรรายนี้
            </div>
          )}
        </div>

        {/* Per-Species Tree Counts Inputs */}
        {selectedPlantTypeIds.length > 0 && (
          <div className="space-y-3 bg-artistic-bg rounded-[24px] p-5 border border-artistic-border shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-artistic-border/60 pb-3">
              <div>
                <label className="text-xs font-bold text-artistic-forest uppercase tracking-wider flex items-center gap-1.5 font-serif">
                  <TreeDeciduous className="w-4 h-4 text-artistic-forest" />
                  จำนวนต้นไม้ได้รับแจกและคงเหลือ แยกตามพันธุ์พืช <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-artistic-dark/60 font-medium mt-0.5">
                  ระบุจำนวนต้นไม้ที่ได้รับแจกและจำนวนคงเหลือสำหรับแต่ละสายพันธุ์พืชที่เลือก
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold font-serif text-artistic-forest bg-artistic-sage/40 border border-artistic-forest/20 px-3 py-1 rounded-full">
                  รวม {totalRemaining.toLocaleString()} / {totalDistributed.toLocaleString()} ต้น
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1">
              {selectedPlantTypeIds.map((id) => {
                const plant = plantTypes.find((p) => p.id === id);
                const dist = speciesCountsMap[id]?.distributedCount ?? '';
                const rem = speciesCountsMap[id]?.remainingCount ?? '';
                const distNum = typeof dist === 'number' ? dist : 0;
                const remNum = typeof rem === 'number' ? rem : 0;
                const rate = distNum > 0 ? Math.round((remNum / distNum) * 100) : 0;

                return (
                  <div key={id} className="bg-artistic-workspace p-3.5 rounded-2xl border border-artistic-border flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-2.5 min-w-[180px]">
                      <div className="w-8 h-8 rounded-xl bg-artistic-sage/40 border border-artistic-forest/20 flex items-center justify-center shrink-0">
                        <Leaf className="w-4 h-4 text-artistic-forest" />
                      </div>
                      <div>
                        <div className="text-xs font-bold font-serif text-artistic-forest">{plant?.name || 'ไม่ทราบชนิด'}</div>
                        <div className="text-[10px] font-medium text-artistic-dark/50">{CATEGORIES[plant?.category || 'other']?.label}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 flex-1 items-center">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-artistic-forest/80 uppercase">ได้รับแจก (ต้น) <span className="text-rose-500">*</span></label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={dist}
                          onChange={(e) => updateSpeciesCount(id, 'distributedCount', e.target.value !== '' ? Number(e.target.value) : '')}
                          placeholder="เช่น 50"
                          className="w-full px-3 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark text-xs font-medium focus:outline-hidden focus:border-artistic-forest"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-artistic-forest/80 uppercase">คงเหลือ (ต้น) <span className="text-rose-500">*</span></label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={rem}
                          onChange={(e) => updateSpeciesCount(id, 'remainingCount', e.target.value !== '' ? Number(e.target.value) : '')}
                          placeholder="เช่น 45"
                          className="w-full px-3 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark text-xs font-medium focus:outline-hidden focus:border-artistic-forest"
                        />
                      </div>

                      <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-center bg-artistic-bg px-3 py-2 rounded-xl border border-artistic-border/60">
                        <span className="text-[10px] font-bold text-artistic-dark/60 sm:hidden">อัตรารอด</span>
                        <span className={`text-xs font-bold font-serif ${distNum > 0 && rate >= 80 ? 'text-emerald-700' : distNum > 0 && rate >= 50 ? 'text-amber-700' : 'text-rose-700'}`}>
                          {distNum > 0 ? `รอด ${rate}%` : 'รอด -%'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Real-time Total Survival Rate Summary Badge */}
        {totalDistributed > 0 && (
          <div className="bg-artistic-sage/20 border border-artistic-olive/20 rounded-2xl p-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-artistic-forest font-serif">สรุปผลรวมอัตราการรอดของทุกสายพันธุ์ในแปลง</div>
              <div className="text-[11px] text-artistic-dark/60 font-medium">สูตร: (รวมต้นไม้คงเหลือ / รวมต้นไม้ได้รับแจก) x 100</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold font-serif text-artistic-forest">
                {Math.round((totalRemaining / totalDistributed) * 100)}%
              </div>
              <div className="text-[10px] text-artistic-dark/50 font-medium">
                รวมรอดตาย {totalRemaining.toLocaleString()} จากทั้งหมด {totalDistributed.toLocaleString()} ต้น
              </div>
            </div>
          </div>
        )}

        {/* Date Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider flex items-center gap-1.5 font-serif">
            <Calendar className="w-3.5 h-3.5 text-artistic-olive" />
            วันที่ทำการปลูก <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={plantingDate}
            onChange={(e) => setPlantingDate(e.target.value)}
            className="w-full px-3.5 py-3 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-medium transition-all shadow-2xs"
          />
        </div>

        {/* Location Coordinates */}
        <div className="space-y-3 bg-artistic-bg rounded-[24px] p-5 border border-artistic-border shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-artistic-forest" />
              <h4 className="text-sm font-bold font-serif text-artistic-forest">พิกัดแปลงปลูก (ภูมิศาสตร์)</h4>
            </div>
            <button
              type="button"
              onClick={handleGetCurrentLocation}
              disabled={isGettingLocation}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-artistic-workspace hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest font-bold text-xs rounded-full transition-all shadow-2xs disabled:opacity-60 cursor-pointer"
            >
              {isGettingLocation ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5 text-artistic-olive" />
              )}
              {isGettingLocation ? 'กำลังดึงพิกัดจากดาวเทียม...' : 'ค้นหาพิกัดปัจจุบัน (GPS)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-artistic-forest/70 uppercase tracking-wider font-serif">
                ละติจูด (Latitude)
              </label>
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="เช่น 18.9432"
                className="w-full px-3.5 py-2.5 bg-artistic-workspace border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-artistic-forest/70 uppercase tracking-wider font-serif">
                ลองจิจูด (Longitude)
              </label>
              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value !== '' ? Number(e.target.value) : '')}
                placeholder="เช่น 98.9015"
                className="w-full px-3.5 py-2.5 bg-artistic-workspace border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-semibold"
              />
            </div>
          </div>

          {locationError && (
            <div className="flex items-start gap-1.5 text-xs text-rose-800 bg-rose-50 p-3 rounded-xl border border-rose-100">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-medium">{locationError}</span>
            </div>
          )}
        </div>

        {/* Photo Capture & Upload */}
        <div className="space-y-3 bg-artistic-bg rounded-[24px] p-5 border border-artistic-border shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-artistic-forest" />
              <h4 className="text-sm font-bold font-serif text-artistic-forest">รูปภาพแปลงเกษตรกร</h4>
            </div>
            <span className="text-xs font-bold font-mono text-artistic-forest bg-artistic-sage/30 px-2.5 py-1 rounded-full border border-artistic-olive/20">
              {photos.length} / 5 ภาพ
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-artistic-dark/60 font-medium leading-relaxed max-w-md">
                ถ่ายรูปภาพแปลงปลูกพืชจริง หรือเลือกรูปภาพจากอุปกรณ์ของคุณ (สามารถเพิ่มได้สูงสุด 5 ภาพ)
              </p>

              {/* Native smartphone trigger & File picker */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingPhoto || photos.length >= 5}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-artistic-olive hover:bg-artistic-olive/95 text-artistic-dark font-bold text-xs rounded-full transition-colors border border-artistic-forest/10 shadow-xs disabled:opacity-40 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  ถ่ายรูป
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={isProcessingPhoto || photos.length >= 5}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-artistic-workspace hover:bg-artistic-sage/20 text-artistic-forest font-bold text-xs rounded-full transition-colors border border-artistic-border shadow-xs disabled:opacity-40 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  เลือกจากคลังภาพ
                </button>
                <input
                  type="file"
                  ref={galleryInputRef}
                  onChange={handlePhotoChange}
                  accept="image/*"
                  multiple
                  className="hidden"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoChange}
                  accept="image/*"
                  multiple
                  capture="environment" // HTML5 magic: triggers back-camera directly on smartphone browsers!
                  className="hidden"
                />
              </div>
            </div>

            {isProcessingPhoto && (
              <div className="flex items-center gap-2 text-xs text-artistic-dark/70 font-semibold bg-artistic-workspace p-2.5 rounded-xl border border-artistic-border">
                <Loader2 className="w-4 h-4 animate-spin text-artistic-forest" />
                <span>กำลังย่อขนาดและเข้ารหัสรูปภาพ...</span>
              </div>
            )}

            {photoError && (
              <div className="text-xs text-rose-600 font-bold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                {photoError}
              </div>
            )}

            {/* Photo Grid Preview Zone */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {photos.map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-square bg-artistic-workspace rounded-2xl border border-artistic-border overflow-hidden relative shadow-2xs group"
                >
                  <img
                    src={url}
                    alt={`Plot photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {/* Sequence badge */}
                  <span className="absolute top-1.5 left-1.5 bg-artistic-forest/80 text-artistic-bg text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                    #{idx + 1}
                  </span>
                  {/* Delete button: always visible on touch screens, on hover for mouse */}
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1.5 right-1.5 p-1.5 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-all shadow-md opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus:opacity-100"
                    title="ลบรูปภาพนี้"
                    aria-label={`ลบรูปภาพที่ ${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Add Photo Tile button if < 5 */}
              {photos.length < 5 && (
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={isProcessingPhoto}
                  className="aspect-square border-2 border-dashed border-artistic-border hover:border-artistic-forest rounded-2xl bg-artistic-workspace/50 hover:bg-artistic-sage/20 flex flex-col items-center justify-center text-artistic-forest transition-all p-2 group cursor-pointer"
                >
                  <Upload className="w-6 h-6 text-artistic-olive group-hover:scale-110 transition-transform mb-1" />
                  <span className="text-[11px] font-bold text-artistic-forest/80">+ เพิ่มรูปภาพ</span>
                  <span className="text-[9px] text-artistic-dark/40 font-mono">({photos.length}/5)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Plot Status Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider font-serif">
            อัตราการรอดของแปลงปลูกพืช
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PLOT_STATUSES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatus(item.value as PlantingRecord['status'])}
                className={`px-3 py-2.5 text-xs font-medium rounded-xl border text-center transition-all cursor-pointer ${
                  status === item.value
                    ? `${item.color} ring-2 ring-artistic-olive/30 font-bold scale-[1.02] border-artistic-olive`
                    : 'bg-artistic-bg border-artistic-border text-artistic-dark/70 hover:bg-artistic-sage/20 hover:text-artistic-forest'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Additional Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider flex items-center gap-1.5 font-serif">
            <FileText className="w-3.5 h-3.5 text-artistic-olive" />
            บันทึกรายละเอียดเพิ่มเติม / หมายเหตุ
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ตัวอย่างเช่น ปริมาณน้ำได้รับเฉลี่ย, สภาพดินทรายปนเหนียว, สารบำรุงพืชที่ใช้, หรือปัญหาศัตรูพืชเบื้องต้น"
            rows={3}
            className="w-full px-3.5 py-3 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/35 focus:outline-hidden focus:border-artistic-forest text-sm font-medium transition-all shadow-2xs"
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-3 border-t border-artistic-border pt-5">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-artistic-bg hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest font-bold text-sm rounded-full transition-colors cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-sm rounded-full shadow-xs transition-colors border border-artistic-forest/10 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            {editingRecord ? 'บันทึกการปรับปรุง' : 'บันทึกการปลูกพืช'}
          </button>
        </div>
      </form>
    </div>
  );
}
export { PLOT_STATUSES };
