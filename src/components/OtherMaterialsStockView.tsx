import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { OtherMaterialStockItem } from '../types';
import { exportTableReportPdf } from '../utils/pdfExport';
import {
  Package,
  Search,
  Plus,
  Edit3,
  Trash2,
  Download,
  FileText,
  X,
  Save,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const MATERIAL_CATEGORIES = [
  'Cable Tray & Ladder',
  'Glands & Lugs',
  'Conduit & Fittings',
  'Earthing & Lightning',
  'Fasteners & Supports',
  'Panel Accessories',
  'Consumables',
  'General'
];

type MaterialStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export const OtherMaterialsStockView: React.FC = () => {
  const {
    otherMaterialsStock,
    upsertOtherMaterialItem,
    deleteOtherMaterialItem,
    canEdit,
    isStaff,
    currentUser,
    settings,
    setIsLoginModalOpen,
    showToast
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | MaterialStatus>('All');
  const [isSaving, setIsSaving] = useState(false);

  const [editingItem, setEditingItem] = useState<{
    id?: string;
    materialName: string;
    category: string;
    specification: string;
    receivedQty: string;
    usedQty: string;
    minThreshold: string;
    unit: string;
    storeLocation: string;
    remarks: string;
  } | null>(null);

  const enrichedRows = useMemo(() => {
    return otherMaterialsStock.map(item => {
      const received = Number(item.receivedQty) || 0;
      const used = Number(item.usedQty) || 0;
      const remaining = received - used;
      const minThreshold = item.minThreshold !== undefined ? Number(item.minThreshold) || 0 : 10;
      let status: MaterialStatus = 'In Stock';
      if (remaining <= 0) status = 'Out of Stock';
      else if (remaining <= minThreshold) status = 'Low Stock';
      return {
        ...item,
        receivedQty: received,
        usedQty: used,
        remainingQty: remaining,
        minThreshold,
        status
      };
    });
  }, [otherMaterialsStock]);

  const categories = useMemo(() => {
    const set = new Set<string>(MATERIAL_CATEGORIES);
    for (const r of enrichedRows) {
      if (r.category) set.add(r.category);
    }
    return ['All', ...Array.from(set).sort()];
  }, [enrichedRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedRows.filter(r => {
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (q) {
        return (
          r.materialName.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.specification.toLowerCase().includes(q) ||
          (r.storeLocation || '').toLowerCase().includes(q) ||
          (r.remarks || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enrichedRows, categoryFilter, statusFilter, searchQuery]);

  const kpis = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const r of enrichedRows) {
      if (r.status === 'In Stock') inStock += 1;
      else if (r.status === 'Low Stock') lowStock += 1;
      else outOfStock += 1;
    }
    return { total: enrichedRows.length, inStock, lowStock, outOfStock };
  }, [enrichedRows]);

  const openNewModal = () => {
    if (!canEdit) {
      showToast('Staff Login Required: Log in as Staff or Admin for manual entry.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingItem({
      materialName: '',
      category: categoryFilter !== 'All' ? categoryFilter : 'General',
      specification: '',
      receivedQty: '0',
      usedQty: '0',
      minThreshold: '10',
      unit: 'pcs',
      storeLocation: '',
      remarks: ''
    });
  };

  const openEditModal = (row: OtherMaterialStockItem) => {
    if (!canEdit) {
      showToast('Staff Login Required: Log in as Staff or Admin to edit materials stock.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingItem({
      id: row.id,
      materialName: row.materialName,
      category: row.category || 'General',
      specification: row.specification || '',
      receivedQty: String(row.receivedQty),
      usedQty: String(row.usedQty),
      minThreshold: String(row.minThreshold ?? 10),
      unit: row.unit || 'pcs',
      storeLocation: row.storeLocation || '',
      remarks: row.remarks || ''
    });
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || isSaving) return;
    if (!editingItem.materialName.trim()) {
      showToast('Material Name is required.', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      const ok = await upsertOtherMaterialItem({
        id: editingItem.id,
        materialName: editingItem.materialName.trim(),
        category: editingItem.category.trim() || 'General',
        specification: editingItem.specification.trim(),
        receivedQty: Number(editingItem.receivedQty) || 0,
        usedQty: Number(editingItem.usedQty) || 0,
        minThreshold: Number(editingItem.minThreshold) || 0,
        unit: editingItem.unit.trim() || 'pcs',
        storeLocation: editingItem.storeLocation.trim(),
        remarks: editingItem.remarks.trim()
      });
      if (ok) setEditingItem(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (row: OtherMaterialStockItem) => {
    if (!canEdit) {
      showToast('Staff Login Required: Log in as Staff or Admin to delete material entries.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    if (!window.confirm(`Remove "${row.materialName}" from Other Materials Stock?`)) return;
    await deleteOtherMaterialItem(row.id);
  };

  const handleExportCsv = () => {
    const headers = [
      'Material Name',
      'Category',
      'Specification',
      'Received',
      'Used',
      'Remaining',
      'Unit',
      'Status',
      'Store Location',
      'Remarks'
    ];
    const rows = filteredRows.map(r => [
      `"${r.materialName.replace(/"/g, '""')}"`,
      `"${r.category.replace(/"/g, '""')}"`,
      `"${r.specification.replace(/"/g, '""')}"`,
      String(r.receivedQty),
      String(r.usedQty),
      String(r.remainingQty),
      `"${r.unit}"`,
      `"${r.status}"`,
      `"${(r.storeLocation || '').replace(/"/g, '""')}"`,
      `"${(r.remarks || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Other_Materials_Stock_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPdf = () => {
    exportTableReportPdf({
      title: 'Other Materials Stock Inventory Report',
      subtitle: `Category: ${categoryFilter} | Status: ${statusFilter}`,
      projectTitle: settings.projectTitle,
      generatedBy: currentUser?.name,
      filename: `Other_Materials_Stock_${new Date().toISOString().slice(0, 10)}.pdf`,
      orientation: 'landscape',
      summary: [
        { label: 'Total Items', value: String(kpis.total) },
        { label: 'In Stock', value: String(kpis.inStock) },
        { label: 'Low Stock', value: String(kpis.lowStock) },
        { label: 'Out of Stock', value: String(kpis.outOfStock) }
      ],
      headers: ['Material Name', 'Category', 'Specification', 'Received', 'Used', 'Remaining', 'Unit', 'Status', 'Store Loc', 'Remarks'],
      rows: filteredRows.map(r => [
        r.materialName,
        r.category,
        r.specification || '—',
        r.receivedQty,
        r.usedQty,
        r.remainingQty,
        r.unit,
        r.status,
        r.storeLocation || '—',
        r.remarks || '—'
      ])
    });
    showToast(`Exported Other Materials Stock PDF (${filteredRows.length} items)`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card p-5 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" />
            Other Materials Stock
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Site inventory tracking for accessories, trays, glands, lugs, conduits, fasteners, and consumables
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {canEdit && (
            <button
              onClick={openNewModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Material</span>
            </button>
          )}
          {isStaff && (
            <>
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-all"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export CSV ({filteredRows.length})</span>
              </button>
              <button
                onClick={handleExportPdf}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 border border-rose-500/50 text-white font-semibold rounded-xl text-xs transition-all shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export PDF ({filteredRows.length})</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Materials</div>
          <div className="text-2xl font-black text-white mt-1">{kpis.total}</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-emerald-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>In Stock</span>
          </div>
          <div className="text-2xl font-black text-emerald-300 mt-1">{kpis.inStock}</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-amber-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock</span>
          </div>
          <div className="text-2xl font-black text-amber-300 mt-1">{kpis.lowStock}</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-rose-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>Out of Stock</span>
          </div>
          <div className="text-2xl font-black text-rose-300 mt-1">{kpis.outOfStock}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-3.5 rounded-2xl flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search material name, category, specification, store location..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-semibold"
          >
            {categories.map(c => (
              <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as 'All' | MaterialStatus)}
            className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-semibold"
          >
            <option value="All">All Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Stock Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
              <tr>
                <th className="py-3 px-3 text-center w-12">#</th>
                <th className="py-3 px-3">Material Name</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Specification / Size</th>
                <th className="py-3 px-3 text-right">Received</th>
                <th className="py-3 px-3 text-right">Used</th>
                <th className="py-3 px-3 text-right">Remaining</th>
                <th className="py-3 px-3 text-center">Unit</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3">Store Location</th>
                <th className="py-3 px-3">Remarks</th>
                {canEdit && <th className="py-3 px-3 text-center w-24">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={canEdit ? 12 : 11} className="py-12 text-center text-slate-500">
                    {enrichedRows.length === 0
                      ? 'No materials entered yet. Staff can click "Add Material" for manual entry.'
                      : 'No materials matched your search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-white">{row.materialName}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {row.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">{row.specification || '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-sky-300 font-semibold">
                      {row.receivedQty.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-300 font-semibold">
                      {row.usedQty.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-black text-emerald-400">
                      {row.remainingQty.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-400">{row.unit}</td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          row.status === 'In Stock'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                            : row.status === 'Low Stock'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                              : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{row.storeLocation || '—'}</td>
                    <td className="py-2.5 px-3 text-slate-400">{row.remarks || '—'}</td>
                    {canEdit && (
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30"
                            title="Edit material"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(row)}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                            title="Remove material"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Material Modal (All Staff) */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-700 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" />
                {editingItem.id ? `Update Material: ${editingItem.materialName}` : 'Add Material (Manual Entry)'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Material Name *</label>
                  <input
                    type="text"
                    required
                    value={editingItem.materialName}
                    onChange={e => setEditingItem({ ...editingItem, materialName: e.target.value })}
                    placeholder="e.g. Cable Gland PG21"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Category</label>
                  <select
                    value={editingItem.category}
                    onChange={e => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-semibold"
                  >
                    {MATERIAL_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Specification / Size</label>
                <input
                  type="text"
                  value={editingItem.specification}
                  onChange={e => setEditingItem({ ...editingItem, specification: e.target.value })}
                  placeholder="e.g. Brass Nickel Plated / 300x50mm"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-sky-300 mb-1">Received Qty</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingItem.receivedQty}
                    onChange={e => setEditingItem({ ...editingItem, receivedQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono font-bold focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-300 mb-1">Used Qty</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingItem.usedQty}
                    onChange={e => setEditingItem({ ...editingItem, usedQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Unit</label>
                  <input
                    type="text"
                    value={editingItem.unit}
                    onChange={e => setEditingItem({ ...editingItem, unit: e.target.value })}
                    placeholder="pcs / m / set"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-semibold"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Calculated Remaining Stock:</span>
                <span className="text-lg font-black font-mono text-emerald-400">
                  {((Number(editingItem.receivedQty) || 0) - (Number(editingItem.usedQty) || 0)).toLocaleString()} {editingItem.unit}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Low Stock Alert</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingItem.minThreshold}
                    onChange={e => setEditingItem({ ...editingItem, minThreshold: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Store Location</label>
                  <input
                    type="text"
                    value={editingItem.storeLocation}
                    onChange={e => setEditingItem({ ...editingItem, storeLocation: e.target.value })}
                    placeholder="e.g. Rack B-2"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Remarks</label>
                <input
                  type="text"
                  value={editingItem.remarks}
                  onChange={e => setEditingItem({ ...editingItem, remarks: e.target.value })}
                  placeholder="Optional notes..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save Material'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
