/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PlantType } from '../types';
import { Leaf, Plus, Search, Edit2, Check, X, Trash2, Tag, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PlantTypeManagerProps {
  plantTypes: PlantType[];
  onAddPlantType: (plantType: Omit<PlantType, 'id'>) => void;
  onEditPlantType: (plantType: PlantType) => void;
  onDeletePlantType: (id: string) => void;
}

const CATEGORIES: Record<PlantType['category'], { label: string; color: string; bg: string }> = {
  fruit: { label: 'ไม้ผล / ผลไม้', color: 'text-amber-800', bg: 'bg-[#FCF5E3] border-amber-800/10' },
  timber: { label: 'ไม้ป่า / ไม้เนื้อแข็ง', color: 'text-artistic-forest', bg: 'bg-artistic-sage/30 border-artistic-forest/10' },
  economic: { label: 'พืชเศรษฐกิจ / อุตสาหกรรม', color: 'text-artistic-dark', bg: 'bg-artistic-olive/30 border-artistic-dark/10' },
  herb: { label: 'สมุนไพร / พืชสวนครัว', color: 'text-[#4F6240]', bg: 'bg-[#EFF3EB] border-[#4F6240]/10' },
  other: { label: 'พืชอื่นๆ', color: 'text-artistic-dark/80', bg: 'bg-artistic-bg border-artistic-border' },
};

export default function PlantTypeManager({
  plantTypes,
  onAddPlantType,
  onEditPlantType,
  onDeletePlantType,
}: PlantTypeManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [deletingPlantType, setDeletingPlantType] = useState<PlantType | null>(null);

  // Add form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PlantType['category']>('economic');
  const [description, setDescription] = useState('');

  // Edit form fields
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<PlantType['category']>('economic');
  const [editDescription, setEditDescription] = useState('');

  const filteredTypes = plantTypes.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      CATEGORIES[t.category].label.includes(searchTerm)
  );

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddPlantType({
      name,
      category,
      description,
    });
    // Reset
    setName('');
    setCategory('economic');
    setDescription('');
    setShowAddForm(false);
  };

  const handleStartEdit = (t: PlantType) => {
    setEditingTypeId(t.id);
    setEditName(t.name);
    setEditCategory(t.category);
    setEditDescription(t.description);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onEditPlantType({
      id,
      name: editName,
      category: editCategory,
      description: editDescription,
    });
    setEditingTypeId(null);
  };

  return (
    <div className="space-y-6" id="plant-type-manager-root">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-artistic-forest tracking-tight">ชนิดและพันธุ์พืช</h2>
          <p className="text-sm text-artistic-dark/60 font-medium">จัดการข้อมูลชนิดพืช ไม้ผล ไม้มีค่า และพืชเศรษฐกิจทั้งหมด</p>
        </div>
        <button
          id="btn-add-plant-toggle"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center justify-center px-5 py-2.5 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg font-bold text-xs rounded-full shadow-xs transition-colors gap-2 self-start sm:self-auto border border-artistic-forest"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'ปิดฟอร์ม' : 'เพิ่มพันธุ์พืชใหม่'}
        </button>
      </div>

      {/* Add Plant Type Form */}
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
              กรอกข้อมูลชนิดพืชใหม่
            </h3>
            <form onSubmit={handleSubmitAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  ชื่อพันธุ์พืช / ชนิดพืช <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Leaf className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น ไม้สักทอง, ทุเรียนหลงลับแล"
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  หมวดหมู่พืช
                </label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-artistic-olive" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PlantType['category'])}
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all appearance-none shadow-xs"
                  >
                    {Object.entries(CATEGORIES).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-artistic-forest/75 uppercase tracking-wider">
                  คำอธิบาย / เทคนิคการดูแลปลูกรักษา
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-3 w-4 h-4 text-artistic-olive" />
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="เทคนิค ข้อจำกัด หรือรายละเอียดสำคัญเพื่อเป็นความรู้"
                    rows={3}
                    className="w-full pl-9 pr-4 py-2.5 bg-artistic-bg border border-artistic-border rounded-xl text-artistic-dark placeholder-artistic-dark/40 focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 text-sm transition-all shadow-xs"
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

      {/* Search Bar */}
      <div className="bg-artistic-workspace rounded-full border border-artistic-border px-5 py-3 shadow-xs flex items-center gap-3">
        <Search className="w-5 h-5 text-artistic-olive shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ค้นหาชื่อพืช พันธุ์พืช หรือคำอธิบาย..."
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

      {/* Plant Types List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTypes.length > 0 ? (
          filteredTypes.map((type) => (
            <div
              key={type.id}
              className="bg-artistic-workspace rounded-[28px] border border-artistic-border hover:border-artistic-olive hover:shadow-md transition-all duration-300 p-6 flex flex-col justify-between"
            >
              {editingTypeId === type.id ? (
                /* Edit Mode */
                <form
                  onSubmit={(e) => handleSaveEdit(e, type.id)}
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                      placeholder="ชื่อพืช"
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as PlantType['category'])}
                      className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                    >
                      {Object.entries(CATEGORIES).map(([key, val]) => (
                        <option key={key} value={key}>
                          {val.label}
                        </option>
                      ))}
                    </select>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full px-3.5 py-2 bg-artistic-bg border border-artistic-border rounded-xl text-sm text-artistic-dark focus:outline-hidden focus:border-artistic-forest focus:ring-2 focus:ring-artistic-forest/10 transition-all font-sans"
                      placeholder="คำอธิบาย"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTypeId(null)}
                      className="p-2 bg-artistic-bg hover:bg-artistic-sage/20 text-artistic-forest border border-artistic-border rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      className="p-2 bg-artistic-forest hover:bg-artistic-forest/90 text-artistic-bg rounded-full border border-artistic-forest transition-colors shadow-xs"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                /* View Mode */
                <>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-artistic-sage/40 flex items-center justify-center text-artistic-forest shrink-0 border border-artistic-olive/25">
                          <Leaf className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold font-serif text-artistic-dark text-base leading-snug">{type.name}</h4>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 mt-1 text-[10px] font-bold rounded-full border ${CATEGORIES[type.category].bg} ${CATEGORIES[type.category].color}`}
                          >
                            {CATEGORIES[type.category].label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-artistic-dark/80 text-xs sm:text-sm leading-relaxed font-sans line-clamp-3 min-h-[48px]">
                      {type.description || 'ไม่มีคำอธิบายเพิ่มเติมเกี่ยวกับพืชชนิดนี้'}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-artistic-border/70 pt-3 mt-4">
                    <button
                      onClick={() => handleStartEdit(type)}
                      className="p-2 text-artistic-forest/60 hover:text-artistic-forest hover:bg-artistic-sage/30 rounded-full transition-colors"
                      title="แก้ไขข้อมูลพืช"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingPlantType(type)}
                      className="p-2 text-artistic-forest/60 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors"
                      title="ลบชนิดพืช"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center bg-artistic-workspace border border-artistic-border rounded-[28px]">
            <Leaf className="w-12 h-12 text-artistic-olive/50 mx-auto mb-3" />
            <p className="text-artistic-forest font-bold font-serif">ไม่พบข้อมูลสายพันธุ์พืชที่ค้นหา</p>
            <p className="text-artistic-dark/60 text-xs mt-1">ลองพิมพ์ระบุชื่อพืชใหม่อีกครั้ง หรือเพิ่มพันธุ์พืชใหม่</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingPlantType && (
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
                  <h3 className="text-base font-bold font-serif text-artistic-dark">ยืนยันการลบสายพันธุ์พืช</h3>
                  <p className="text-xs text-artistic-dark/60 font-medium">พันธุ์นี้จะถูกนำออกจากทุกบันทึก (บันทึกที่ปลูกพันธุ์นี้เพียงชนิดเดียวจะถูกลบ)</p>
                </div>
              </div>

              <div className="bg-artistic-workspace p-4 rounded-2xl border border-artistic-border space-y-2 text-xs font-medium text-artistic-dark/80">
                <div>
                  <span className="text-artistic-dark/50">ชื่อพืช:</span>{' '}
                  <strong className="text-artistic-forest font-serif">{deletingPlantType.name}</strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">หมวดหมู่:</span>{' '}
                  <strong className="text-artistic-forest">
                    {CATEGORIES[deletingPlantType.category]?.label || 'อื่นๆ'}
                  </strong>
                </div>
                <div>
                  <span className="text-artistic-dark/50">คำอธิบาย:</span>{' '}
                  <span>{deletingPlantType.description || 'ไม่มีคำอธิบายเพิ่มเติม'}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeletingPlantType(null)}
                  className="px-5 py-2.5 bg-artistic-workspace hover:bg-artistic-sage/20 border border-artistic-border text-artistic-forest text-xs font-bold rounded-full transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    onDeletePlantType(deletingPlantType.id);
                    setDeletingPlantType(null);
                  }}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-full shadow-xs transition-colors"
                >
                  ยืนยันลบสายพันธุ์พืช
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
export { CATEGORIES };
