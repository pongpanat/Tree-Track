/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Farmer, PROJECTS } from '../types';
import { User, Phone, MapPin, Calendar, Plus, Search, Edit2, Check, X, Trash2, FolderKanban, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FarmerManagerProps {
  farmers: Farmer[];
  onAddFarmer: (farmer: Omit<Farmer, 'id'>) => void;
  onEditFarmer: (farmer: Farmer) => void;
  onDeleteFarmer: (id: string) => void;
}

export default function FarmerManager({
  farmers,
  onAddFarmer,
  onEditFarmer,
  onDeleteFarmer,
}: FarmerManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFarmerId, setEditingFarmerId] = useState<string | null>(null);
  const [deletingFarmer, setDeletingFarmer] = useState<Farmer | null>(null);

  // Add form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [projectId, setProjectId] = useState('proj-1');
  const [joinedDate, setJoinedDate] = useState(new Date().toISOString().split('T')[0]);

  // Edit form fields
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editProjectId, setEditProjectId] = useState('proj-1');
  const [editJoinedDate, setEditJoinedDate] = useState('');

  const filteredFarmers = farmers.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.phone.includes(searchTerm) ||
      f.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = selectedProjectFilter === 'all' || (f.projectId || 'proj-1') === selectedProjectFilter;
    return matchesSearch && matchesProject;
  });

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddFarmer({
      name,
      phone,
      address,
      projectId,
      joinedDate,
    });
    // Reset
    setName('');
    setPhone('');
    setAddress('');
    setProjectId('proj-1');
    setJoinedDate(new Date().toISOString().split('T')[0]);
    setShowAddForm(false);
  };

  const handleStartEdit = (f: Farmer) => {
    setEditingFarmerId(f.id);
    setEditName(f.name);
    setEditPhone(f.phone);
    setEditAddress(f.address);
    setEditProjectId(f.projectId || 'proj-1');
    setEditJoinedDate(f.joinedDate);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onEditFarmer({
      id,
      name: editName,
      phone: editPhone,
      address: editAddress,
      projectId: editProjectId,
      joinedDate: editJoinedDate,
    });
    setEditingFarmerId(null);
  };

  return (
    <div className="space-y-6" id="farmer-manager-root">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-artistic-forest tracking-tight">การจัดการข้อมูลเกษตรกร</h2>
          <p className="text-sm text-artistic-dark/60 font-medium">ลงทะเบียน แก้ไข และดูรายชื่อเกษตรกรในโครงการทั้งหมด</p>
        </div>
        <button
          id="btn-add-farmer-toggle"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center justify-center px-5 py-2.5 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-xs rounded-full shadow-xs transition-colors gap-2 self-start sm:self-auto border border-artistic-forest"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'ปิดฟอร์ม' : 'ลงทะเบียนเกษตรกรใหม่'}
        </button>
      </div>

      {/* Add Farmer Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-artistic-workspace rounded-[28px] border border-artistic-border p-6 shadow-xs"
          >
            <h3 className="text-lg font-bold font-serif text-artistic-forest mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-artistic-forest" />
              กรอกข้อมูลเกษตรกรใหม่
            </h3>
            <form onSubmit={handleSubmitAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/80 uppercase tracking-wider flex items-center gap-1.5 font-serif">
                  <FolderKanban className="w-3.5 h-3.5 text-artistic-olive" />
                  สังกัดหัวข้อโครงการ <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest text-sm font-bold font-serif transition-all shadow-xs"
                >
                  {PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.code}] {p.title} ({p.watershed})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  ชื่อ - นามสกุล <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น นายเกษตร มั่นคง"
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  เบอร์โทรศัพท์
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="เช่น 081-XXXX-XXX"
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
                  />
                </div>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  ที่อยู่ / ที่ตั้งของที่ดิน/ฟาร์ม
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-artistic-olive" />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="ที่อยู่สำหรับติดต่อ หรือที่ตั้งแปลงเกษตรกรรม"
                    rows={2}
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  วันที่ลงทะเบียนเข้าร่วม
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
                  <input
                    type="date"
                    required
                    value={joinedDate}
                    onChange={(e) => setJoinedDate(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4.5 py-2 bg-artistic-bg border border-artistic-border hover:bg-artistic-sage/20 text-artistic-forest font-bold text-xs rounded-full transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-xs rounded-full shadow-xs transition-colors border border-artistic-forest"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="space-y-3">
        <div className="bg-artistic-workspace rounded-full border border-artistic-border px-5 py-3 shadow-xs flex items-center gap-3">
          <Search className="w-5 h-5 text-artistic-olive shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่อเกษตรกร, เบอร์โทรศัพท์, หรือที่อยู่..."
            className="w-full bg-transparent text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden text-sm font-medium"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="p-1 text-artistic-forest/60 hover:text-artistic-forest rounded-full hover:bg-artistic-sage/20 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter by Project Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1">
          <span className="text-xs font-bold text-artistic-forest/70 shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            กรองตามโครงการ:
          </span>
          <button
            onClick={() => setSelectedProjectFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
              selectedProjectFilter === 'all'
                ? 'bg-artistic-forest text-artistic-bg border-artistic-forest shadow-2xs'
                : 'bg-artistic-workspace text-artistic-dark/70 border-artistic-border hover:border-artistic-forest/40'
            }`}
          >
            ทุกโครงการ ({farmers.length} คน)
          </button>
          {PROJECTS.map((p) => {
            const count = farmers.filter((f) => (f.projectId || 'proj-1') === p.id).length;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProjectFilter(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                  selectedProjectFilter === p.id
                    ? 'bg-artistic-forest text-artistic-bg border-artistic-forest shadow-2xs'
                    : 'bg-artistic-workspace text-artistic-dark/70 border-artistic-border hover:border-artistic-forest/40'
                }`}
              >
                {p.code} ({count} คน)
              </button>
            );
          })}
        </div>
      </div>

      {/* Farmers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFarmers.length > 0 ? (
          filteredFarmers.map((farmer) => {
            const farmerProj = PROJECTS.find((p) => p.id === (farmer.projectId || 'proj-1')) || PROJECTS[0];

            return (
              <div
                key={farmer.id}
                className="bg-artistic-workspace rounded-[28px] border border-artistic-border hover:border-artistic-olive hover:shadow-md transition-all duration-300 p-6 flex flex-col justify-between"
              >
                {editingFarmerId === farmer.id ? (
                  /* Edit Mode Form */
                  <form
                    onSubmit={(e) => handleSaveEdit(e, farmer.id)}
                    className="space-y-4"
                  >
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-artistic-forest uppercase tracking-wider block mb-1">
                          โครงการ
                        </label>
                        <select
                          value={editProjectId}
                          onChange={(e) => setEditProjectId(e.target.value)}
                          className="w-full px-3 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-xs font-bold text-artistic-dark focus:outline-hidden focus:border-artistic-forest font-serif"
                        >
                          {PROJECTS.map((p) => (
                            <option key={p.id} value={p.id}>
                              [{p.code}] {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                        placeholder="ชื่อ-นามสกุล"
                      />
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                        placeholder="เบอร์โทรศัพท์"
                      />
                      <textarea
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                        placeholder="ที่อยู่"
                        rows={2}
                      />
                      <input
                        type="date"
                        required
                        value={editJoinedDate}
                        onChange={(e) => setEditJoinedDate(e.target.value)}
                        className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingFarmerId(null)}
                        className="p-2 bg-artistic-bg hover:bg-artistic-sage/20 text-artistic-forest border border-artistic-border rounded-full transition-colors"
                        title="ยกเลิก"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="submit"
                        className="p-2 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg rounded-full border border-artistic-forest transition-colors shadow-xs"
                        title="บันทึก"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  /* View Mode Card */
                  <>
                    <div className="space-y-4">
                      {/* Project Badge */}
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border font-mono ${farmerProj.badgeColor}`}>
                          [{farmerProj.code}] {farmerProj.title}
                        </span>
                      </div>

                      {/* Card Title Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-artistic-sage/40 flex items-center justify-center text-artistic-forest border border-artistic-olive/25">
                            <User className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-bold font-serif text-artistic-dark text-base leading-snug">{farmer.name}</h4>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-artistic-forest bg-artistic-sage/30 px-2.5 py-0.5 rounded-full border border-artistic-olive/20 mt-1">
                              <Calendar className="w-3 h-3" />
                              เข้าร่วม: {new Date(farmer.joinedDate).toLocaleDateString('th-TH', { year: '2-digit', month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="space-y-2 text-artistic-dark/80 text-xs sm:text-sm font-medium">
                        <div className="flex items-center gap-2.5">
                          <Phone className="w-4 h-4 text-artistic-olive shrink-0" />
                          <span>{farmer.phone || 'ไม่ระบุเบอร์โทรศัพท์'}</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-artistic-olive shrink-0 mt-0.5" />
                          <span className="line-clamp-2 text-artistic-dark/65 font-sans leading-relaxed">{farmer.address || 'ไม่ระบุที่อยู่'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2 border-t border-artistic-border/70 pt-3 mt-4">
                      <button
                        onClick={() => handleStartEdit(farmer)}
                        className="p-2 text-artistic-forest/60 hover:text-artistic-forest hover:bg-artistic-sage/30 rounded-full transition-colors"
                        title="แก้ไขข้อมูล"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingFarmer(farmer)}
                        className="p-2 text-artistic-forest/60 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors"
                        title="ลบข้อมูล"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center bg-artistic-workspace border border-artistic-border rounded-[28px]">
            <User className="w-12 h-12 text-artistic-olive/50 mx-auto mb-3" />
            <p className="text-artistic-forest font-bold font-serif">ไม่พบข้อมูลเกษตรกรที่ค้นหา</p>
            <p className="text-artistic-dark/60 text-xs mt-1">ลองพิมพ์ค้นหาใหม่อีกครั้ง หรือเพิ่มเกษตรกรใหม่</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingFarmer && (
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
                  <h3 className="text-base font-bold font-serif text-artistic-dark">ยืนยันการลบข้อมูลเกษตรกร</h3>
                  <p className="text-xs text-artistic-dark/60 font-medium">ประวัติการปลูกพืชของเกษตรกรคนนี้จะถูกลบไปด้วย</p>
                </div>
              </div>

              <div className="bg-artistic-workspace p-4 rounded-2xl border border-artistic-border space-y-2 text-xs font-medium text-artistic-dark/80">
                <div>
                  <span className="text-artistic-dark/50">ชื่อ-นามสกุล:</span>{' '}
                  <strong className="text-artistic-forest font-serif">{deletingFarmer.name}</strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">เบอร์โทรศัพท์:</span>{' '}
                  <strong>{deletingFarmer.phone || 'ไม่ระบุ'}</strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">ที่อยู่:</span>{' '}
                  <strong>{deletingFarmer.address || 'ไม่ระบุ'}</strong>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeletingFarmer(null)}
                  className="px-5 py-2.5 bg-artistic-workspace hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest text-xs font-bold rounded-full transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    onDeleteFarmer(deletingFarmer.id);
                    setDeletingFarmer(null);
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-full shadow-xs transition-colors"
                >
                  ยืนยันลบเกษตรกร
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
