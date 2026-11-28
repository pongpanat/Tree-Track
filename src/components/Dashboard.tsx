/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Farmer, PlantType, PlantingRecord, PROJECTS } from '../types';
import { CATEGORIES } from './PlantTypeManager';
import {
  Users,
  TreeDeciduous,
  Sprout,
  Heart,
  Plus,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  Calendar,
  FolderKanban,
  CheckCircle2,
  Filter,
  Target,
} from 'lucide-react';

interface DashboardProps {
  farmers: Farmer[];
  plantTypes: PlantType[];
  records: PlantingRecord[];
  onNavigateToTab: (tab: 'dashboard' | 'farmers' | 'plantTypes' | 'records' | 'addRecord') => void;
}

export default function Dashboard({
  farmers,
  plantTypes,
  records,
  onNavigateToTab,
}: DashboardProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');

  // Helper to resolve record's project ID safely
  const getRecordProjectId = (r: PlantingRecord): string => {
    if (r.projectId) return r.projectId;
    if (r.id === 'r-1') return 'proj-3';
    if (r.id === 'r-2') return 'proj-1';
    if (r.id === 'r-3') return 'proj-2';
    if (r.id === 'r-4') return 'proj-4';
    return 'proj-1';
  };

  // Filter records based on active project selection
  const displayRecords = selectedProjectId === 'all'
    ? records
    : records.filter((r) => getRecordProjectId(r) === selectedProjectId);

  // Filter farmers based on active project selection
  const displayFarmers = selectedProjectId === 'all'
    ? farmers
    : farmers.filter((f) => {
        const isRegisteredInProj = (f.projectId || 'proj-1') === selectedProjectId;
        const hasRecordsInProj = displayRecords.some((r) => r.farmerId === f.id);
        return isRegisteredInProj || hasRecordsInProj;
      });

  // 1. Calculate Overall / Filtered Metrics
  const totalFarmers = displayFarmers.length;
  const totalDistributedTrees = displayRecords.reduce((acc, curr) => acc + (curr.distributedCount || 0), 0);
  const totalRemainingTrees = displayRecords.reduce((acc, curr) => acc + (curr.remainingCount || 0), 0);
  const totalPlantTypes = plantTypes.length;

  const overallSurvivalRate = totalDistributedTrees > 0 
    ? Math.round((totalRemainingTrees / totalDistributedTrees) * 100) 
    : 0;

  // 2. Statistics for each of the 4 Projects
  const projectStats = PROJECTS.map((proj) => {
    const projRecords = records.filter((r) => getRecordProjectId(r) === proj.id);
    const distributed = projRecords.reduce((acc, curr) => acc + (curr.distributedCount || 0), 0);
    const remaining = projRecords.reduce((acc, curr) => acc + (curr.remainingCount || 0), 0);
    const farmerIds = new Set([
      ...farmers.filter((f) => (f.projectId || 'proj-1') === proj.id).map((f) => f.id),
      ...projRecords.map((r) => r.farmerId),
    ]);
    const survivalRate = distributed > 0 ? Math.round((remaining / distributed) * 100) : 0;
    const progressPercent = proj.targetTrees > 0 ? Math.min(100, Math.round((remaining / proj.targetTrees) * 100)) : 0;

    return {
      ...proj,
      recordsCount: projRecords.length,
      distributed,
      remaining,
      farmerCount: farmerIds.size,
      survivalRate,
      progressPercent,
    };
  });

  // 3. Data for Species Tree Count Chart
  const treeCountsBySpecies = plantTypes.map((type) => {
    let remaining = 0;
    let distributed = 0;

    displayRecords.forEach((r) => {
      if (r.speciesCounts && r.speciesCounts.length > 0) {
        const item = r.speciesCounts.find((s) => s.plantTypeId === type.id);
        if (item) {
          remaining += item.remainingCount || 0;
          distributed += item.distributedCount || 0;
        }
      } else if (
        r.plantTypeIds && r.plantTypeIds.length > 0
          ? r.plantTypeIds.includes(type.id)
          : r.plantTypeId === type.id
      ) {
        remaining += r.remainingCount || 0;
        distributed += r.distributedCount || 0;
      }
    });

    return {
      name: type.name,
      remaining,
      distributed,
    };
  }).sort((a, b) => b.remaining - a.remaining);

  const maxSpeciesCount = Math.max(...treeCountsBySpecies.map((s) => s.remaining), 1);

  // 4. Data for Survival Rate Distribution
  const survivalDist = displayRecords.reduce(
    (acc, curr) => {
      const rate = curr.distributedCount > 0 ? (curr.remainingCount / curr.distributedCount) * 100 : 0;
      if (rate >= 80) {
        acc.high += 1;
      } else if (rate >= 50) {
        acc.medium += 1;
      } else {
        acc.low += 1;
      }
      return acc;
    },
    { high: 0, medium: 0, low: 0 }
  );

  const distLabels = {
    high: { label: 'รอดชีวิตสูง (80-100%)', color: 'bg-emerald-500' },
    medium: { label: 'รอดชีวิตปานกลาง (50-79%)', color: 'bg-amber-500' },
    low: { label: 'ต้องการดูแลด่วน (0-49%)', color: 'bg-rose-500' },
  };

  const recentRecords = [...displayRecords]
    .sort((a, b) => new Date(b.plantingDate).getTime() - new Date(a.plantingDate).getTime())
    .slice(0, 3);

  const getFarmerName = (id: string) => {
    return farmers.find((f) => f.id === id)?.name || 'ไม่ระบุชื่อ';
  };

  const getPlantNamesForRecord = (r: PlantingRecord) => {
    const ids = r.plantTypeIds && r.plantTypeIds.length > 0
      ? r.plantTypeIds
      : r.plantTypeId ? [r.plantTypeId] : [];
    const names = ids.map((id) => plantTypes.find((t) => t.id === id)?.name).filter(Boolean);
    return names.length > 0 ? names.join(', ') : 'ไม่ระบุพืช';
  };

  const activeProjectTitle = selectedProjectId === 'all'
    ? 'ภาพรวมทุกโครงการ'
    : PROJECTS.find((p) => p.id === selectedProjectId)?.title || '';

  return (
    <div className="space-y-6" id="dashboard-root">
      {/* Welcome Banner */}
      <div className="bg-artistic-forest rounded-[32px] p-6 sm:p-8 text-artistic-bg shadow-sm relative overflow-hidden border border-artistic-forest">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:block">
          <svg className="w-full h-full text-artistic-sage" fill="currentColor" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,100 C30,40 70,60 100,0 L100,100 Z" />
          </svg>
        </div>
        <div className="relative z-10 space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-artistic-olive text-artistic-dark px-3 py-1 rounded-full border border-artistic-forest/10">
            <TrendingUp className="w-3 h-3" />
            ระบบสำรวจและบันทึกข้อมูลพิกัดสีเขียวอัจฉริยะ
          </span>
          <h1 className="text-2xl sm:text-3.5xl font-bold font-serif tracking-tight text-artistic-bg">
            ระบบบันทึกข้อมูลการปลูกต้นไม้ ต้นน้ำปิงและต้นน้ำวัง
          </h1>
        </div>
      </div>

      {/* SECTION 1: 4 Projects Cards & Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-artistic-border/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-artistic-forest" />
              <h2 className="text-lg sm:text-xl font-bold font-serif text-artistic-forest">
                4 โครงการปลูกต้นไม้
              </h2>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedProjectId('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                selectedProjectId === 'all'
                  ? 'bg-artistic-forest text-artistic-bg border-artistic-forest shadow-2xs'
                  : 'bg-artistic-workspace text-artistic-dark/70 border-artistic-border hover:border-artistic-forest/40'
              }`}
            >
              ภาพรวมทั้งหมด 4 โครงการ
            </button>
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProjectId(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                  selectedProjectId === p.id
                    ? 'bg-artistic-forest text-artistic-bg border-artistic-forest shadow-2xs'
                    : 'bg-artistic-workspace text-artistic-dark/70 border-artistic-border hover:border-artistic-forest/40'
                }`}
              >
                {p.code}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Project Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projectStats.map((proj) => {
            const isSelected = selectedProjectId === proj.id;
            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProjectId(isSelected ? 'all' : proj.id)}
                className={`cursor-pointer bg-artistic-workspace border rounded-[24px] p-5 shadow-xs transition-all duration-300 relative overflow-hidden group ${
                  isSelected
                    ? 'border-2 border-artistic-forest bg-artistic-sage/20 shadow-md'
                    : 'border-artistic-border hover:border-artistic-forest/50 hover:shadow-sm'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border font-mono ${proj.badgeColor}`}>
                        {proj.code}
                      </span>
                      {proj.targetTrees > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-artistic-forest/80 bg-artistic-sage/40 px-2 py-0.5 rounded-md border border-artistic-forest/20">
                          <Target className="w-3 h-3 text-artistic-forest" />
                          เป้าหมาย {proj.targetTrees.toLocaleString()} ต้น
                        </span>
                      )}
                      {proj.watershed && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-artistic-forest/80 bg-artistic-sage/30 px-2 py-0.5 rounded-md border border-artistic-olive/20">
                          <MapPin className="w-3 h-3 text-artistic-olive" />
                          {proj.watershed}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold font-serif text-artistic-dark group-hover:text-artistic-forest transition-colors">
                      {proj.title}
                    </h3>
                  </div>
                  {isSelected && (
                    <span className="shrink-0 text-[10px] font-bold bg-artistic-forest text-artistic-bg px-2.5 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      เลือกอยู่
                    </span>
                  )}
                </div>

                <p className="text-xs text-artistic-dark/70 font-medium mb-3.5 leading-relaxed">
                  {proj.description}
                </p>

                {/* Remaining Trees Summary */}
                <div className="mb-3.5 bg-artistic-bg p-3 rounded-xl border border-artistic-border/60 flex justify-between items-center text-xs font-semibold">
                  <span className="text-artistic-forest/80 font-bold text-[11px]">จำนวนต้นไม้คงเหลือรอด</span>
                  <span className="font-serif font-bold text-artistic-dark text-sm">
                    {proj.remaining.toLocaleString()} <span className="text-artistic-dark/60 font-sans font-normal text-xs">ต้น</span>
                  </span>
                </div>

                {/* Progress toward planting target */}
                {proj.targetTrees > 0 && (
                  <div className="mb-3.5 space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-artistic-forest/80">
                      <span>ความคืบหน้าเทียบเป้าหมาย</span>
                      <span className="font-serif text-artistic-dark">
                        {proj.progressPercent}% <span className="font-sans font-normal text-artistic-dark/60">({proj.remaining.toLocaleString()} / {proj.targetTrees.toLocaleString()} ต้น)</span>
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-artistic-bg rounded-full overflow-hidden border border-artistic-border/60"
                      role="progressbar"
                      aria-valuenow={proj.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div style={{ width: `${proj.progressPercent}%` }} className="h-full bg-artistic-olive rounded-full transition-all duration-500" />
                    </div>
                  </div>
                )}

                {/* Project Metrics Summary Row */}
                <div className="grid grid-cols-4 gap-1.5 text-center border-t border-artistic-border/50 pt-2.5">
                  <div className="bg-artistic-bg/80 py-1.5 px-1 rounded-lg border border-artistic-border/40">
                    <span className="block text-[9px] text-artistic-dark/60 font-bold uppercase">เกษตรกร</span>
                    <span className="text-sm font-bold font-serif text-artistic-dark">{proj.farmerCount} <span className="text-[9px] font-sans font-normal">ราย</span></span>
                  </div>
                  <div className="bg-artistic-bg/80 py-1.5 px-1 rounded-lg border border-artistic-border/40">
                    <span className="block text-[9px] text-artistic-dark/60 font-bold uppercase">ได้รับแจก</span>
                    <span className="text-sm font-bold font-serif text-artistic-dark">{proj.distributed.toLocaleString()} <span className="text-[9px] font-sans font-normal">ต้น</span></span>
                  </div>
                  <div className="bg-artistic-bg/80 py-1.5 px-1 rounded-lg border border-artistic-border/40">
                    <span className="block text-[9px] text-artistic-dark/60 font-bold uppercase">คงเหลือรอด</span>
                    <span className="text-sm font-bold font-serif text-artistic-forest">{proj.remaining.toLocaleString()} <span className="text-[9px] font-sans font-normal">ต้น</span></span>
                  </div>
                  <div className="bg-artistic-bg/80 py-1.5 px-1 rounded-lg border border-artistic-border/40">
                    <span className="block text-[9px] text-artistic-dark/60 font-bold uppercase">อัตรารอด</span>
                    <span className="text-sm font-bold font-serif text-emerald-700">{proj.survivalRate}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Filter Title Indicator if filtered */}
      {selectedProjectId !== 'all' && (
        <div className="bg-artistic-sage/30 border border-artistic-olive/30 rounded-2xl p-3.5 flex items-center justify-between text-xs font-bold text-artistic-forest">
          <span className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-artistic-olive" />
            กำลังแสดงข้อมูลเฉพาะโครงการ: <span className="font-serif text-sm text-artistic-dark">{activeProjectTitle}</span>
          </span>
          <button
            onClick={() => setSelectedProjectId('all')}
            className="text-[11px] underline hover:text-artistic-dark transition-colors"
          >
            แสดงทุกโครงการ
          </button>
        </div>
      )}

      {/* Highlights Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Farmers */}
        <div className="bg-artistic-workspace border border-artistic-border rounded-[24px] p-5 flex items-center justify-between shadow-xs hover:border-artistic-olive hover:shadow-sm transition-all duration-300">
          <div className="space-y-1">
            <span className="text-xs font-bold text-artistic-forest/70 uppercase tracking-wider">เกษตรกรที่เข้าร่วม</span>
            <p className="text-2xl font-bold text-artistic-dark font-serif">{totalFarmers} <span className="text-sm font-sans font-normal text-artistic-dark/60">ราย</span></p>
          </div>
          <div className="w-11 h-11 rounded-full bg-artistic-sage/40 text-artistic-forest flex items-center justify-center shrink-0 border border-artistic-olive/20">
            <Users className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Metric 2: Total Trees */}
        <div className="bg-artistic-workspace border border-artistic-border rounded-[24px] p-5 flex items-center justify-between shadow-xs hover:border-artistic-olive hover:shadow-sm transition-all duration-300">
          <div className="space-y-1">
            <span className="text-xs font-bold text-artistic-forest/70 uppercase tracking-wider">คงเหลือ / ได้รับแจก</span>
            <p className="text-2xl font-bold text-artistic-dark font-serif">
              <span className="text-artistic-forest">{totalRemainingTrees.toLocaleString()}</span>
              <span className="text-artistic-dark/30 mx-1 text-xl">/</span>
              <span className="text-artistic-dark/60 text-base font-medium">{totalDistributedTrees.toLocaleString()}</span>
              <span className="text-sm font-sans font-normal text-artistic-dark/60 ml-1.5">ต้น</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-artistic-sage/40 text-artistic-forest flex items-center justify-center shrink-0 border border-artistic-olive/20">
            <TreeDeciduous className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Metric 3: Plant Species Count */}
        <div className="bg-artistic-workspace border border-artistic-border rounded-[24px] p-5 flex items-center justify-between shadow-xs hover:border-artistic-olive hover:shadow-sm transition-all duration-300">
          <div className="space-y-1">
            <span className="text-xs font-bold text-artistic-forest/70 uppercase tracking-wider">ชนิดพันธุ์พืช</span>
            <p className="text-2xl font-bold text-artistic-dark font-serif">{totalPlantTypes}</p>
            <span className="text-[10px] text-artistic-dark/60 font-medium">สายพันธุ์ลงทะเบียน</span>
          </div>
          <div className="w-11 h-11 rounded-full bg-artistic-sage/40 text-artistic-forest flex items-center justify-center shrink-0 border border-artistic-olive/20">
            <Sprout className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Metric 4: Health Rate */}
        <div className="bg-artistic-workspace border border-artistic-border rounded-[24px] p-5 flex items-center justify-between shadow-xs hover:border-artistic-olive hover:shadow-sm transition-all duration-300">
          <div className="space-y-1">
            <span className="text-xs font-bold text-artistic-forest/70 uppercase tracking-wider">อัตราการรอดเฉลี่ย</span>
            <p className="text-2xl font-bold text-artistic-dark font-serif">{overallSurvivalRate}%</p>
            <span className="text-[10px] text-artistic-dark/60 font-medium">จากแจกจ่ายของ{selectedProjectId === 'all' ? 'ทุกโครงการ' : 'โครงการนี้'}</span>
          </div>
          <div className="w-11 h-11 rounded-full bg-artistic-sage/40 text-artistic-forest flex items-center justify-center shrink-0 border border-artistic-olive/20">
            <Heart className="w-5.5 h-5.5" />
          </div>
        </div>
      </div>

      {/* Main Charts & Actions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Species Tree Count Charts */}
        <div className="lg:col-span-2 bg-artistic-workspace rounded-[28px] border border-artistic-border p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold font-serif text-artistic-forest">จำนวนต้นไม้จำแนกตามชนิดพันธุ์</h3>
            <p className="text-xs text-artistic-dark/60 font-medium">เปรียบเทียบจำนวนต้นไม้ของพืชแต่ละชนิดใน {activeProjectTitle}</p>
          </div>

          {/* Custom SVG/Bar Chart */}
          <div className="space-y-4">
            {treeCountsBySpecies.length > 0 ? (
              treeCountsBySpecies.map((item) => {
                const percentage = Math.round((item.remaining / maxSpeciesCount) * 100);
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-artistic-dark/80">
                      <span>{item.name}</span>
                      <span className="font-serif font-bold text-artistic-forest">
                        คงเหลือ {item.remaining.toLocaleString()} / แจก {item.distributed.toLocaleString()} ต้น
                      </span>
                    </div>
                    <div className="w-full h-3.5 bg-artistic-bg rounded-full overflow-hidden border border-artistic-border/60">
                      <div
                        style={{ width: `${percentage}%` }}
                        className="h-full bg-artistic-forest rounded-full transition-all duration-500"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-artistic-dark/45 text-xs font-medium">
                ไม่มีข้อมูลแปลงปลูกสำหรับการคำนวณ
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Status Distribution & Quick Links */}
        <div className="bg-artistic-workspace rounded-[28px] border border-artistic-border p-6 shadow-xs flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold font-serif text-artistic-forest">ระดับอัตราการรอดรายแปลง</h3>
              <p className="text-xs text-artistic-dark/60 font-medium">สัดส่วนความสำเร็จของการรอดชีวิตแบ่งตามกลุ่มแปลง</p>
            </div>

            {/* Status distribution bar */}
            <div className="space-y-3.5 pt-2">
              {displayRecords.length > 0 ? (
                Object.entries(survivalDist).map(([distKey, count]) => {
                  const percentage = displayRecords.length > 0 ? Math.round((count / displayRecords.length) * 100) : 0;
                  const item = distLabels[distKey as keyof typeof distLabels];
                  return (
                    <div key={distKey} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-artistic-dark/80">
                        <span className="flex items-center gap-1.5 font-medium">
                          <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                          {item.label}
                        </span>
                        <span className="font-serif">
                          {count} แปลง ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-artistic-bg rounded-full overflow-hidden border border-artistic-border/60">
                        <div
                          style={{ width: `${percentage}%` }}
                          className={`h-full ${item.color} rounded-full`}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-artistic-dark/45 text-xs font-medium">
                  ไม่มีข้อมูลอัตราการรอดของแปลงในโครงการนี้
                </div>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="border-t border-artistic-border/80 pt-4 space-y-2">
            <h4 className="text-[10px] font-bold text-artistic-forest/60 uppercase tracking-wider mb-2">ทางลัดจัดการระบบ</h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigateToTab('addRecord')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-artistic-olive hover:bg-artistic-olive/90 text-artistic-dark text-xs font-bold rounded-full transition-colors border border-artistic-forest/10"
              >
                <Plus className="w-3.5 h-3.5" />
                บันทึกการปลูก
              </button>
              <button
                onClick={() => onNavigateToTab('farmers')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-artistic-bg border border-artistic-border hover:bg-artistic-sage/20 text-artistic-forest text-xs font-bold rounded-full transition-colors"
              >
                <Users className="w-3.5 h-3.5" />
                ลงทะเบียนเกษตรกร
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent records lists */}
      <div className="bg-artistic-workspace rounded-[28px] border border-artistic-border p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-serif text-artistic-forest">ประวัติการบันทึกล่าสุด</h3>
            <p className="text-xs text-artistic-dark/60 font-medium">ข้อมูลสำรวจและพิกัดภูมิศาสตร์ใน {activeProjectTitle}</p>
          </div>
          <button
            onClick={() => onNavigateToTab('records')}
            className="inline-flex items-center gap-1 text-xs font-bold text-artistic-forest hover:text-artistic-forest/80 transition-colors"
          >
            ดูทั้งหมด
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentRecords.length > 0 ? (
            recentRecords.map((r) => {
              const projCode = PROJECTS.find((p) => p.id === getRecordProjectId(r))?.code;
              return (
                <div
                  key={r.id}
                  className="border border-artistic-border/60 rounded-2xl p-4.5 space-y-3 hover:border-artistic-olive hover:shadow-xs transition-all duration-200 bg-artistic-bg"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {projCode && (
                        <span className="text-[9px] font-bold text-artistic-dark font-mono bg-artistic-olive/30 px-2 py-0.5 rounded-full">
                          {projCode}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-artistic-forest bg-artistic-sage/40 border border-artistic-olive/30 px-2.5 py-0.5 rounded-full">
                        {getPlantNamesForRecord(r)}
                      </span>
                    </div>
                    <span className="text-[10px] text-artistic-dark/50 font-mono font-medium">
                      {new Date(r.plantingDate).toLocaleDateString('th-TH', { year: '2-digit', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-artistic-dark">{getFarmerName(r.farmerId)}</h4>
                    <p className="text-[11px] text-artistic-forest font-bold leading-relaxed">
                      คงเหลือ / ได้รับแจก: <span className="font-serif font-extrabold text-sm text-artistic-dark">{r.remainingCount} / {r.distributedCount}</span> ต้น
                    </p>
                  </div>

                  {r.latitude !== null && r.longitude !== null && (
                    <div className="flex items-center gap-1 text-[11px] text-artistic-dark/60 font-mono font-medium">
                      <MapPin className="w-3.5 h-3.5 text-artistic-olive" />
                      {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-6 text-center text-artistic-dark/45 text-xs font-medium">
              ยังไม่มีการบันทึกข้อมูลแปลงในโครงการนี้
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
