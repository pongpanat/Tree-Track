/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { storage, StorageFullError } from './lib/storage';
import { removePlantTypeFromRecords } from './lib/records';
import { Farmer, PlantType, PlantingRecord } from './types';

// Import components
import Dashboard from './components/Dashboard';
import FarmerManager from './components/FarmerManager';
import PlantTypeManager from './components/PlantTypeManager';
import RecordList from './components/RecordList';
import RecordForm from './components/RecordForm';

import {
  TreeDeciduous,
  LayoutDashboard,
  Users,
  Sprout,
  FolderOpen,
  PlusCircle,
  Database,
  Download,
  Upload,
  RefreshCw,
  Github,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'farmers' | 'plantTypes' | 'records' | 'addRecord'>('dashboard');

  // Core application states loaded from LocalStorage
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [plantTypes, setPlantTypes] = useState<PlantType[]>([]);
  const [records, setRecords] = useState<PlantingRecord[]>([]);
  const [editingRecord, setEditingRecord] = useState<PlantingRecord | null>(null);

  // Backup / Settings modal states
  const [showSettings, setShowSettings] = useState(false);
  const [importStatus, setImportStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  // Load initial data
  useEffect(() => {
    setFarmers(storage.getFarmers());
    setPlantTypes(storage.getPlantTypes());
    setRecords(storage.getRecords());
  }, []);

  // บันทึกลง Storage ก่อนอัปเดต state — หากพื้นที่เต็มจะแจ้งเตือนและไม่เปลี่ยนแปลงข้อมูลบนหน้าจอ
  const persist = (save: () => void): boolean => {
    try {
      save();
      return true;
    } catch (e) {
      console.error('Storage error:', e);
      alert(e instanceof StorageFullError ? e.message : 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
      return false;
    }
  };

  const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // State update handlers & Synchronization with Storage
  const handleAddFarmer = (newFarmer: Omit<Farmer, 'id'>) => {
    const nextFarmers: Farmer[] = [
      ...farmers,
      { ...newFarmer, id: newId('f') },
    ];
    if (!persist(() => storage.saveFarmers(nextFarmers))) return;
    setFarmers(nextFarmers);
  };

  const handleEditFarmer = (updatedFarmer: Farmer) => {
    const nextFarmers = farmers.map((f) => (f.id === updatedFarmer.id ? updatedFarmer : f));
    if (!persist(() => storage.saveFarmers(nextFarmers))) return;
    setFarmers(nextFarmers);
  };

  const handleDeleteFarmer = (id: string) => {
    const nextFarmers = farmers.filter((f) => f.id !== id);
    if (!persist(() => storage.saveFarmers(nextFarmers))) return;
    setFarmers(nextFarmers);

    // Cascade delete: delete all records belonging to this farmer
    const nextRecords = records.filter((r) => r.farmerId !== id);
    if (!persist(() => storage.saveRecords(nextRecords))) return;
    setRecords(nextRecords);
  };

  const handleAddPlantType = (newType: Omit<PlantType, 'id'>) => {
    const nextTypes: PlantType[] = [
      ...plantTypes,
      { ...newType, id: newId('p') },
    ];
    if (!persist(() => storage.savePlantTypes(nextTypes))) return;
    setPlantTypes(nextTypes);
  };

  const handleEditPlantType = (updatedType: PlantType) => {
    const nextTypes = plantTypes.map((t) => (t.id === updatedType.id ? updatedType : t));
    if (!persist(() => storage.savePlantTypes(nextTypes))) return;
    setPlantTypes(nextTypes);
  };

  const handleDeletePlantType = (id: string) => {
    const nextTypes = plantTypes.filter((t) => t.id !== id);
    if (!persist(() => storage.savePlantTypes(nextTypes))) return;
    setPlantTypes(nextTypes);

    // นำพันธุ์พืชนี้ออกจากบันทึก (ลบทั้งบันทึกเฉพาะกรณีที่ไม่เหลือพันธุ์อื่นในแปลง)
    const nextRecords = removePlantTypeFromRecords(records, id);
    if (!persist(() => storage.saveRecords(nextRecords))) return;
    setRecords(nextRecords);
  };

  const handleAddRecord = (newRecord: Omit<PlantingRecord, 'id'>) => {
    const nextRecords: PlantingRecord[] = [
      ...records,
      { ...newRecord, id: newId('r') },
    ];
    if (!persist(() => storage.saveRecords(nextRecords))) return;
    setRecords(nextRecords);
    setActiveTab('records'); // auto-redirect to logs on success
  };

  const handleDeleteRecord = (id: string) => {
    const nextRecords = records.filter((r) => r.id !== id);
    if (!persist(() => storage.saveRecords(nextRecords))) return;
    setRecords(nextRecords);
  };

  const handleUpdateRecord = (updatedRecord: PlantingRecord) => {
    const nextRecords = records.map((r) => (r.id === updatedRecord.id ? updatedRecord : r));
    if (!persist(() => storage.saveRecords(nextRecords))) return;
    setRecords(nextRecords);
    setEditingRecord(null);
    setActiveTab('records');
  };

  const handleEditRecordStart = (record: PlantingRecord) => {
    setEditingRecord(record);
    setActiveTab('addRecord');
  };

  // Full backup exports
  const handleExportBackup = () => {
    const backupJson = storage.exportData();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(backupJson);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `tree_planting_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Full backup imports
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = ''; // ให้เลือกไฟล์เดิมซ้ำได้
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      let success = false;
      try {
        success = storage.importData(content);
      } catch (err) {
        setImportStatus({
          success: false,
          message: err instanceof StorageFullError ? err.message : 'นำเข้าข้อมูลไม่สำเร็จ',
        });
        return;
      }
      if (success) {
        setFarmers(storage.getFarmers());
        setPlantTypes(storage.getPlantTypes());
        setRecords(storage.getRecords());
        setImportStatus({ success: true, message: 'นำเข้าข้อมูลสำรองสำเร็จแล้ว!' });
      } else {
        setImportStatus({ success: false, message: 'โครงสร้างไฟล์สำรองไม่ถูกต้อง กรุณาใช้ไฟล์ .json ที่ถูกต้อง' });
      }
    };
    reader.readAsText(file);
  };

  // Reset to original Thai seeds
  const handleResetToDefaults = () => {
    if (confirm('คำเตือน: คุณต้องการล้างข้อมูลปัจจุบันทั้งหมดและแทนที่ด้วยพารามิเตอร์เริ่มต้นใช่หรือไม่?')) {
      storage.resetToDefaults();
      setFarmers(storage.getFarmers());
      setPlantTypes(storage.getPlantTypes());
      setRecords(storage.getRecords());
      setShowSettings(false);
    }
  };

  return (
    <div className="min-h-screen bg-artistic-bg flex flex-col font-sans antialiased text-artistic-dark" id="app-shell">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 bg-artistic-bg/95 backdrop-blur-xs border-b border-artistic-border/80 z-40 px-4 sm:px-6 py-4.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-full bg-artistic-forest flex items-center justify-center text-artistic-bg shadow-sm">
              <TreeDeciduous className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-base font-bold font-serif tracking-tight text-artistic-forest">ระบบบันทึกข้อมูลการปลูกต้นไม้</h1>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2 text-xs font-semibold text-artistic-forest">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 border ${
                activeTab === 'dashboard'
                  ? 'bg-artistic-forest text-artistic-bg border-artistic-forest font-bold shadow-xs'
                  : 'bg-transparent text-artistic-forest/80 border-transparent hover:bg-artistic-sage/30 hover:text-artistic-forest'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              แดชบอร์ดสรุป
            </button>

            <button
              onClick={() => setActiveTab('farmers')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 border ${
                activeTab === 'farmers'
                  ? 'bg-artistic-forest text-artistic-bg border-artistic-forest font-bold shadow-xs'
                  : 'bg-transparent text-artistic-forest/80 border-transparent hover:bg-artistic-sage/30 hover:text-artistic-forest'
              }`}
            >
              <Users className="w-4 h-4" />
              เกษตรกร
            </button>

            <button
              onClick={() => setActiveTab('plantTypes')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 border ${
                activeTab === 'plantTypes'
                  ? 'bg-artistic-forest text-artistic-bg border-artistic-forest font-bold shadow-xs'
                  : 'bg-transparent text-artistic-forest/80 border-transparent hover:bg-artistic-sage/30 hover:text-artistic-forest'
              }`}
            >
              <Sprout className="w-4 h-4" />
              ชนิดพันธุ์พืช
            </button>

            <button
              onClick={() => setActiveTab('records')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-all duration-200 border ${
                activeTab === 'records'
                  ? 'bg-artistic-forest text-artistic-bg border-artistic-forest font-bold shadow-xs'
                  : 'bg-transparent text-artistic-forest/80 border-transparent hover:bg-artistic-sage/30 hover:text-artistic-forest'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              ประวัติการปลูกพืช
            </button>
          </nav>

          {/* Utilities Button Trigger (Settings & Backups) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setEditingRecord(null);
                setActiveTab('addRecord');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-artistic-olive hover:bg-artistic-olive/90 text-artistic-dark font-bold text-xs rounded-full shadow-xs transition-colors border border-artistic-forest/15"
            >
              <PlusCircle className="w-4 h-4" />
              บันทึกพิกัดใหม่
            </button>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 bg-artistic-workspace hover:bg-artistic-sage/20 text-artistic-forest rounded-full transition-colors border border-artistic-border"
              title="ตั้งค่าและสำรองข้อมูล"
            >
              <Database className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Pane */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard
                farmers={farmers}
                plantTypes={plantTypes}
                records={records}
                onNavigateToTab={setActiveTab}
              />
            )}

            {activeTab === 'farmers' && (
              <FarmerManager
                farmers={farmers}
                onAddFarmer={handleAddFarmer}
                onEditFarmer={handleEditFarmer}
                onDeleteFarmer={handleDeleteFarmer}
              />
            )}

            {activeTab === 'plantTypes' && (
              <PlantTypeManager
                plantTypes={plantTypes}
                onAddPlantType={handleAddPlantType}
                onEditPlantType={handleEditPlantType}
                onDeletePlantType={handleDeletePlantType}
              />
            )}

            {activeTab === 'records' && (
              <RecordList
                records={records}
                farmers={farmers}
                plantTypes={plantTypes}
                onDeleteRecord={handleDeleteRecord}
                onEditRecord={handleEditRecordStart}
              />
            )}

            {activeTab === 'addRecord' && (
              <RecordForm
                farmers={farmers}
                plantTypes={plantTypes}
                onSubmitRecord={handleAddRecord}
                onUpdateRecord={handleUpdateRecord}
                editingRecord={editingRecord}
                onCancel={() => {
                  setEditingRecord(null);
                  setActiveTab('records');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Expandable Settings & Data Management Drawer/Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 bg-artistic-dark/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-artistic-bg rounded-[32px] p-6 shadow-2xl border border-artistic-border/80 max-w-md w-full relative space-y-6"
            >
              <div className="flex items-center justify-between border-b border-artistic-border pb-3.5">
                <h3 className="text-base font-bold font-serif text-artistic-forest flex items-center gap-2">
                  <Database className="w-5 h-5 text-artistic-forest" />
                  การสำรองและจัดการฐานข้อมูล
                </h3>
                <button
                  onClick={() => {
                    setShowSettings(false);
                    setImportStatus(null);
                  }}
                  className="p-1 hover:bg-artistic-sage/20 rounded-full text-artistic-forest/60 hover:text-artistic-forest transition-colors"
                >
                  <Database className="hidden" /> {/* dummy */}
                  <span className="text-xs font-bold px-2.5 py-1 bg-artistic-workspace border border-artistic-border rounded-full cursor-pointer">ปิด</span>
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-artistic-dark/70 leading-relaxed font-medium">
                  เนื่องจากแอปพลิเคชันจัดเก็บข้อมูลภายในเบราว์เซอร์เครื่องนี้ (Local Storage) คุณสามารถส่งออก (Export) ข้อมูลทั้งหมดเป็นไฟล์เพื่อสำรองความปลอดภัย หรือนำเข้า (Import) บนอุปกรณ์อื่นได้
                </p>

                {/* Export action */}
                <div className="flex items-center justify-between border border-artistic-border rounded-2xl p-3.5 bg-artistic-workspace">
                  <div>
                    <h4 className="text-xs font-bold text-artistic-forest">สำรองไฟล์ออก</h4>
                    <p className="text-[10px] text-artistic-dark/50">บันทึกเป็นไฟล์ .json ลงเครื่อง</p>
                  </div>
                  <button
                    onClick={handleExportBackup}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg text-xs font-bold rounded-full shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    ดาวน์โหลด
                  </button>
                </div>

                {/* Import action */}
                <div className="flex items-center justify-between border border-artistic-border rounded-2xl p-3.5 bg-artistic-workspace">
                  <div>
                    <h4 className="text-xs font-bold text-artistic-forest">นำเข้าไฟล์สำรอง</h4>
                    <p className="text-[10px] text-artistic-dark/50">อัพเดทประวัติจากไฟล์สำรอง</p>
                  </div>
                  <label className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-artistic-bg border border-artistic-border hover:border-artistic-olive text-artistic-forest text-xs font-bold rounded-full cursor-pointer transition-colors shadow-xs">
                    <Upload className="w-3.5 h-3.5 text-artistic-forest/60" />
                    เลือกไฟล์
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Import Alert Status */}
                {importStatus && (
                  <div
                    className={`p-3 rounded-xl text-xs font-bold ${
                      importStatus.success
                        ? 'bg-artistic-sage/40 text-artistic-forest border border-artistic-olive/40'
                        : 'bg-rose-50 text-rose-800 border border-rose-100'
                    }`}
                  >
                    {importStatus.message}
                  </div>
                )}

                {/* Reset Action */}
                <div className="pt-4 border-t border-artistic-border flex items-center justify-between">
                  <span className="text-[10px] text-artistic-forest/60 font-bold uppercase tracking-wider">ข้อมูลทดสอบระบบ</span>
                  <button
                    onClick={handleResetToDefaults}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100/80 text-rose-700 text-xs font-bold rounded-full transition-colors border border-rose-100"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    รีเซ็ตเป็นตัวอย่างเริ่มต้น
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Tab Navigation Bar (Sticky Bottom) */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 bg-artistic-bg/95 backdrop-blur-md border-t border-artistic-border/80 py-3.5 px-4 flex items-center justify-around z-40 shadow-lg rounded-t-2xl">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-all duration-200 ${
            activeTab === 'dashboard' ? 'text-artistic-forest scale-105' : 'text-artistic-forest/50'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          สรุปผล
        </button>

        <button
          onClick={() => setActiveTab('farmers')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-all duration-200 ${
            activeTab === 'farmers' ? 'text-artistic-forest scale-105' : 'text-artistic-forest/50'
          }`}
        >
          <Users className="w-5 h-5" />
          เกษตรกร
        </button>

        <button
          onClick={() => setActiveTab('plantTypes')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-all duration-200 ${
            activeTab === 'plantTypes' ? 'text-artistic-forest scale-105' : 'text-artistic-forest/50'
          }`}
        >
          <Sprout className="w-5 h-5" />
          พันธุ์พืช
        </button>

        <button
          onClick={() => setActiveTab('records')}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-all duration-200 ${
            activeTab === 'records' ? 'text-artistic-forest scale-105' : 'text-artistic-forest/50'
          }`}
        >
          <FolderOpen className="w-5 h-5" />
          ประวัติการปลูก
        </button>
      </footer>
    </div>
  );
}
