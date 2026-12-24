import React, { useMemo, useState } from 'react';
import { useApp, normalizeCableStockKey } from '../context/AppContext';
import { CableStockItem } from '../types';
import { normalizeStatus } from './ScheduleView';
import { exportTableReportPdf } from '../utils/pdfExport';
import {
  Package,
  Search,
  Plus,
  Download,
  FileText,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowUpRight,
  Lock,
  Layers,
  TrendingDown,
  Warehouse,
  Save,
  RotateCcw
} from 'lucide-react';

type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Not Entered';

interface MergedStockRow {
  id: string;
  cableType: string;
  conductorSize: string;
  entriesCount: number;
  totalRuns: number;
  laidRuns: number;
  receivedQty: number;
  usedQty: number;
  remainingQty: number;
  minThreshold: number;
  unit: string;
  drumNo: string;
  storeLocation: string;
  remarks: string;
  updatedAt?: string;
  updatedBy?: string;
  status: StockStatus;
  isCustomOnly: boolean;
  hasSavedRecord: boolean;
}

export const CableStockView: React.FC = () => {
  const {
    cables,
    boq,
    cableStock,
    upsertCableStockItem,
    deleteCableStockItem,
    restoreHiddenCableStock,
    currentUser,
    isStaff,
    settings,
    canEdit,
    setIsLoginModalOpen,
    setCableSizeFilter,
    setCableTypeFilter,
    setActiveView,
    showToast
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const hiddenCount = useMemo(() => cableStock.filter(s => s.hidden).length, [cableStock]);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isSaving, setIsSaving] = useState(false);
  const [editingRow, setEditingRow] = useState<{
    isNew: boolean;
    id?: string;
    cableType: string;
    conductorSize: string;
    receivedQty: string;
    usedQty: string;
    minThreshold: string;
    unit: string;
    drumNo: string;
    storeLocation: string;
    remarks: string;
  } | null>(null);

  // Merge all unique cable (type, size) from live schedule + boq + saved cableStock
  const mergedRows = useMemo<MergedStockRow[]>(() => {
    const map = new Map<
      string,
      {
        cableType: string;
        conductorSize: string;
        entriesCount: number;
        totalRuns: number;
        laidRuns: number;
      }
    >();

    // Seed from BOQ summary first
    for (const b of boq) {
      const cType = (b.cableType || 'Other').trim().replace(/\s+/g, ' ');
      const cSize = (b.conductorSize || 'Unknown').trim().replace(/\s+/g, ' ');
      const key = normalizeCableStockKey(cType, cSize);
      if (!map.has(key)) {
        map.set(key, {
          cableType: cType,
          conductorSize: cSize,
          entriesCount: 0,
          totalRuns: 0,
          laidRuns: 0
        });
      }
    }

    // Aggregate live cable entries
    for (const c of cables) {
      const cType = (c.cableType || 'Other').trim().replace(/\s+/g, ' ');
      const cSize = (c.cableSize || 'Unknown').trim().replace(/\s+/g, ' ');
      const key = normalizeCableStockKey(cType, cSize);
      const existing = map.get(key) || {
        cableType: cType,
        conductorSize: cSize,
        entriesCount: 0,
        totalRuns: 0,
        laidRuns: 0
      };
      const runs = Number(c.runs) || 1;
      const layingNorm = normalizeStatus(c.cableLayingStatus);
      const isLaid = layingNorm === 'Complete By VEL' || layingNorm === 'Complete By Bargen';

      existing.entriesCount += 1;
      existing.totalRuns += runs;
      if (isLaid) existing.laidRuns += runs;
      map.set(key, existing);
    }

    // Index saved stock records
    const stockMap = new Map<string, CableStockItem>();
    for (const s of cableStock) {
      const key = normalizeCableStockKey(s.cableType, s.conductorSize);
      stockMap.set(key, s);
    }

    const result: MergedStockRow[] = [];

    // 1. Add all scheduled (and BOQ) cable combinations (unless hidden by Admin)
    for (const [key, agg] of map.entries()) {
      const saved = stockMap.get(key);
      if (saved?.hidden) continue;
      const receivedQty = saved ? Number(saved.receivedQty) || 0 : 0;
      const usedQty = saved ? Number(saved.usedQty) || 0 : 0;
      const remainingQty = receivedQty - usedQty;
      const minThreshold = saved?.minThreshold !== undefined ? Number(saved.minThreshold) || 0 : 50;

      let status: StockStatus = 'Not Entered';
      if (saved && (receivedQty > 0 || usedQty > 0)) {
        if (remainingQty <= 0) status = 'Out of Stock';
        else if (remainingQty <= minThreshold) status = 'Low Stock';
        else status = 'In Stock';
      }

      result.push({
        id: saved?.id || `${agg.cableType}::${agg.conductorSize}`,
        cableType: agg.cableType,
        conductorSize: agg.conductorSize,
        entriesCount: agg.entriesCount,
        totalRuns: agg.totalRuns,
        laidRuns: agg.laidRuns,
        receivedQty,
        usedQty,
        remainingQty,
        minThreshold,
        unit: saved?.unit || 'm',
        drumNo: saved?.drumNo || '',
        storeLocation: saved?.storeLocation || '',
        remarks: saved?.remarks || '',
        updatedAt: saved?.updatedAt,
        updatedBy: saved?.updatedBy,
        status,
        isCustomOnly: false,
        hasSavedRecord: Boolean(saved)
      });
    }

    // 2. Add any custom stock items not present in schedule/BOQ (unless hidden)
    for (const s of cableStock) {
      if (s.hidden) continue;
      const key = normalizeCableStockKey(s.cableType, s.conductorSize);
      if (!map.has(key)) {
        const receivedQty = Number(s.receivedQty) || 0;
        const usedQty = Number(s.usedQty) || 0;
        const remainingQty = receivedQty - usedQty;
        const minThreshold = s.minThreshold !== undefined ? Number(s.minThreshold) || 0 : 50;

        let status: StockStatus = 'Not Entered';
        if (receivedQty > 0 || usedQty > 0) {
          if (remainingQty <= 0) status = 'Out of Stock';
          else if (remainingQty <= minThreshold) status = 'Low Stock';
          else status = 'In Stock';
        }

        result.push({
          id: s.id,
          cableType: s.cableType.trim(),
          conductorSize: s.conductorSize.trim(),
          entriesCount: 0,
          totalRuns: 0,
          laidRuns: 0,
          receivedQty,
          usedQty,
          remainingQty,
          minThreshold,
          unit: s.unit || 'm',
          drumNo: s.drumNo || '',
          storeLocation: s.storeLocation || '',
          remarks: s.remarks || '',
          updatedAt: s.updatedAt,
          updatedBy: s.updatedBy,
          status,
          isCustomOnly: true,
          hasSavedRecord: true
        });
      }
    }

    // Sort: items with stock entered first (or by totalRuns desc)
    return result.sort((a, b) => {
      if (a.hasSavedRecord !== b.hasSavedRecord) return a.hasSavedRecord ? -1 : 1;
      if (b.totalRuns !== a.totalRuns) return b.totalRuns - a.totalRuns;
      return a.cableType.localeCompare(b.cableType);
    });
  }, [cables, boq, cableStock]);

  const uniqueTypes = useMemo(() => {
    const set = new Set(mergedRows.map(r => r.cableType));
    return Array.from(set).sort();
  }, [mergedRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedRows.filter(row => {
      if (typeFilter !== 'All' && row.cableType !== typeFilter) return false;
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (q) {
        const match =
          row.cableType.toLowerCase().includes(q) ||
          row.conductorSize.toLowerCase().includes(q) ||
          row.drumNo.toLowerCase().includes(q) ||
          row.storeLocation.toLowerCase().includes(q) ||
          row.remarks.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [mergedRows, typeFilter, statusFilter, searchQuery]);

  // Summary KPIs
  const totalTypes = mergedRows.length;
  const totalReceived = useMemo(() => mergedRows.reduce((s, r) => s + r.receivedQty, 0), [mergedRows]);
  const totalUsed = useMemo(() => mergedRows.reduce((s, r) => s + r.usedQty, 0), [mergedRows]);
  const totalRemaining = useMemo(() => mergedRows.reduce((s, r) => s + r.remainingQty, 0), [mergedRows]);
  const lowOrOutCount = useMemo(
    () => mergedRows.filter(r => r.status === 'Low Stock' || r.status === 'Out of Stock').length,
    [mergedRows]
  );

  const openEditModal = (row: MergedStockRow) => {
    if (!canEdit) {
      showToast('Staff Login Required: Log in as Senior Engineer or Admin to update cable stock.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingRow({
      isNew: false,
      id: row.id,
      cableType: row.cableType,
      conductorSize: row.conductorSize,
      receivedQty: String(row.receivedQty),
      usedQty: String(row.usedQty),
      minThreshold: String(row.minThreshold),
      unit: row.unit || 'm',
      drumNo: row.drumNo || '',
      storeLocation: row.storeLocation || '',
      remarks: row.remarks || ''
    });
  };

  const openNewModal = () => {
    if (!canEdit) {
      showToast('Staff Login Required: Log in as Senior Engineer or Admin to add cable stock.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingRow({
      isNew: true,
      cableType: 'YFY',
      conductorSize: '',
      receivedQty: '0',
      usedQty: '0',
      minThreshold: '50',
      unit: 'm',
      drumNo: '',
      storeLocation: '',
      remarks: ''
    });
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow || isSaving) return;
    if (!editingRow.cableType.trim() || !editingRow.conductorSize.trim()) {
      showToast('Cable Type and Conductor Size are required.', 'warning');
      return;
    }

    const inputKey = normalizeCableStockKey(editingRow.cableType, editingRow.conductorSize);
    const matchedRow = editingRow.isNew
      ? mergedRows.find(r => normalizeCableStockKey(r.cableType, r.conductorSize) === inputKey)
      : undefined;

    setIsSaving(true);
    try {
      const ok = await upsertCableStockItem({
        id: editingRow.id || matchedRow?.id,
        cableType: matchedRow?.cableType || editingRow.cableType.trim(),
        conductorSize: matchedRow?.conductorSize || editingRow.conductorSize.trim(),
        receivedQty: Number(editingRow.receivedQty) || 0,
        usedQty: Number(editingRow.usedQty) || 0,
        minThreshold: Number(editingRow.minThreshold) || 0,
        unit: editingRow.unit || 'm',
        drumNo: editingRow.drumNo.trim(),
        storeLocation: editingRow.storeLocation.trim(),
        remarks: editingRow.remarks.trim()
      });

      if (ok) {
        setEditingRow(null);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Cable Type',
      'Conductor Size',
      'Scheduled Entries',
      'Laid Runs',
      'Total Runs',
      'Received Stock',
      'Used Length',
      'Remaining Stock',
      'Unit',
      'Min Alert',
      'Status',
      'Drum / Lot No',
      'Store Location',
      'Remarks',
      'Last Updated By'
    ];
    const csvRows = filteredRows.map(r => [
      `"${r.cableType}"`,
      `"${r.conductorSize}"`,
      r.entriesCount,
      r.laidRuns,
      r.totalRuns,
      r.receivedQty,
      r.usedQty,
      r.remainingQty,
      `"${r.unit}"`,
      r.minThreshold,
      `"${r.status}"`,
      `"${r.drumNo.replace(/"/g, '""')}"`,
      `"${r.storeLocation.replace(/"/g, '""')}"`,
      `"${r.remarks.replace(/"/g, '""')}"`,
      `"${r.updatedBy || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Remaining_Cable_Stock_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Remaining Cable Stock CSV report', 'success');
  };

  const handleExportPdf = () => {
    const headers = [
      'Cable Type',
      'Size',
      'Entries',
      'Laid / Total Runs',
      'Received',
      'Used',
      'Remaining',
      'Min Alert',
      'Status',
      'Drum / Lot',
      'Store Location'
    ];
    const rows = filteredRows.map(r => [
      r.cableType,
      r.conductorSize,
      r.entriesCount,
      `${r.laidRuns}/${r.totalRuns}`,
      `${r.receivedQty} ${r.unit}`,
      `${r.usedQty} ${r.unit}`,
      `${r.remainingQty} ${r.unit}`,
      `${r.minThreshold} ${r.unit}`,
      r.status,
      r.drumNo || '-',
      r.storeLocation || '-'
    ]);
    const totalRem = filteredRows.reduce((acc, r) => acc + r.remainingQty, 0);
    const lowOrOut = filteredRows.filter(r => r.status === 'Low Stock' || r.status === 'Out of Stock').length;
    exportTableReportPdf({
      title: 'Remaining Cable Stock Report',
      subtitle: `Filter: ${typeFilter} | Status: ${statusFilter} (${filteredRows.length} items)`,
      projectTitle: settings.projectTitle,
      generatedBy: currentUser?.name,
      filename: `Remaining_Cable_Stock_${new Date().toISOString().slice(0, 10)}.pdf`,
      orientation: 'landscape',
      summary: [
        { label: 'Items Shown', value: String(filteredRows.length) },
        { label: 'Total Remaining', value: `${totalRem.toLocaleString()} m` },
        { label: 'Low / Out of Stock', value: String(lowOrOut) }
      ],
      headers,
      rows
    });
    showToast(`Exported Remaining Cable Stock PDF (${filteredRows.length} items)`, 'success');
  };

  const handleJumpToSchedule = (size: string, type: string) => {
    setCableSizeFilter(size);
    setCableTypeFilter(type);
    setActiveView('schedule');
  };

  const handleRemoveStockItem = async (id: string, cableType: string, conductorSize: string) => {
    if (!isAdmin) {
      showToast('Admin Only: Log in as Administrator to remove cable items from Cable Stock.', 'warning');
      setIsLoginModalOpen(true);
      return;
    }
    const confirmed = window.confirm(
      `Remove "${cableType} (${conductorSize})" from the Cable Stock list?\n\nNote: This will not delete cables from the main Schedule.`
    );
    if (!confirmed) return;
    await deleteCableStockItem(id, cableType, conductorSize);
  };

  const getStatusBadge = (status: StockStatus) => {
    switch (status) {
      case 'In Stock':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> In Stock
          </span>
        );
      case 'Low Stock':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            <AlertTriangle className="w-3 h-3" /> Low Stock
          </span>
        );
      case 'Out of Stock':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
            <TrendingDown className="w-3 h-3" /> Out of Stock
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            Not Entered
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="glass-card p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Store & Inventory Control
            </span>
            <span className="text-xs text-slate-400">Real-Time Cloud Synced</span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-amber-400" />
            Remaining Cable Stock Amount
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track received cable stock, site consumption, and remaining balance across all cable types and sizes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isAdmin && hiddenCount > 0 && (
            <button
              onClick={() => restoreHiddenCableStock()}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-semibold rounded-xl text-xs transition-all"
              title="Restore previously removed schedule cable items to Cable Stock"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Removed ({hiddenCount})</span>
            </button>
          )}
          {isStaff && (
            <>
              <button
                onClick={openNewModal}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md shadow-amber-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Cable Stock</span>
              </button>
              <button
                onClick={handleExportCsv}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-all"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={handleExportPdf}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 border border-rose-500/50 text-white font-semibold rounded-xl text-xs transition-all shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 text-xs">
        <div className="p-4 rounded-2xl glass-card border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center justify-between">
            <span>Cable Types</span>
            <Layers className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{totalTypes}</div>
          <div className="text-[10.5px] text-slate-400 mt-1">Unique sizes in tracker</div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center justify-between">
            <span>Total Received</span>
            <Package className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400 font-mono">
            {totalReceived.toLocaleString()} <span className="text-xs font-normal text-slate-400">m</span>
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">Total store intake</div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center justify-between">
            <span>Total Used / Laid</span>
            <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {totalUsed.toLocaleString()} <span className="text-xs font-normal text-slate-400">m</span>
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">
            {totalReceived > 0 ? `${Math.round((totalUsed / totalReceived) * 100)}% consumed` : '0% consumed'}
          </div>
        </div>

        <div className="p-4 rounded-2xl glass-card border border-emerald-500/40 bg-emerald-500/5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1 flex items-center justify-between">
            <span>Remaining Stock</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {totalRemaining.toLocaleString()} <span className="text-xs font-normal text-slate-300">m</span>
          </div>
          <div className="text-[10.5px] text-emerald-300/80 mt-1">Available in store</div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === 'Low Stock' ? 'All' : 'Low Stock')}
          className={`p-4 rounded-2xl glass-card border cursor-pointer transition-all ${
            lowOrOutCount > 0 ? 'border-rose-500/40 hover:border-rose-400' : 'border-slate-800'
          }`}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center justify-between">
            <span>Stock Alerts</span>
            <AlertTriangle className={`w-3.5 h-3.5 ${lowOrOutCount > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
          </div>
          <div className={`text-2xl font-black font-mono ${lowOrOutCount > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
            {lowOrOutCount}
          </div>
          <div className="text-[10.5px] text-slate-400 mt-1">Low or Out of Stock</div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card p-3.5 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search cable type, size, drum #, store location..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="All">All Cable Types ({uniqueTypes.length})</option>
            {uniqueTypes.map(t => (
              <option key={t} value={t}>
                Type: {t}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="All">All Stock Status ({totalTypes})</option>
            <option value="In Stock">✓ In Stock</option>
            <option value="Low Stock">⚠ Low Stock</option>
            <option value="Out of Stock">✕ Out of Stock</option>
            <option value="Not Entered">• Not Entered</option>
          </select>

          {(searchQuery || typeFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
                setStatusFilter('All');
              }}
              className="px-2.5 py-2 text-slate-400 hover:text-amber-300 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Cable Stock Table */}
      <div className="glass-card rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
              <tr>
                <th className="py-3 px-4">Cable Type & Size</th>
                <th className="py-3 px-3 text-center">Schedule Runs (Laid / Total)</th>
                <th className="py-3 px-3 text-right">Received Stock</th>
                <th className="py-3 px-3 text-right">Used / Laid</th>
                <th className="py-3 px-4 text-right">Remaining Stock</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3">Drum # / Store Location</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No cable stock items matched your filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map(row => {
                  const pctRemaining =
                    row.receivedQty > 0
                      ? Math.max(0, Math.min(100, Math.round((row.remainingQty / row.receivedQty) * 100)))
                      : 0;

                  return (
                    <tr key={row.id} className="hover:bg-slate-900/60 transition-colors">
                      {/* Cable Type & Size */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold text-[11px]">
                            {row.cableType}
                          </span>
                          <span className="font-mono font-bold text-white text-xs">{row.conductorSize}</span>
                        </div>
                        {row.remarks && (
                          <div className="text-[10.5px] text-slate-400 mt-1 truncate max-w-[240px]" title={row.remarks}>
                            {row.remarks}
                          </div>
                        )}
                      </td>

                      {/* Schedule Runs */}
                      <td className="py-3 px-3 text-center">
                        {row.totalRuns > 0 ? (
                          <button
                            onClick={() => handleJumpToSchedule(row.conductorSize, row.cableType)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[11px] transition-colors"
                            title="Click to view these cables in Schedule"
                          >
                            <span className="text-emerald-400 font-bold">{row.laidRuns}</span>
                            <span className="text-slate-500">/</span>
                            <span>{row.totalRuns} Runs</span>
                            <ArrowUpRight className="w-3 h-3 text-amber-400" />
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[11px]">Custom Stock</span>
                        )}
                      </td>

                      {/* Received */}
                      <td className="py-3 px-3 text-right font-mono font-semibold text-sky-300">
                        {row.receivedQty.toLocaleString()} <span className="text-[10px] text-slate-500">{row.unit}</span>
                      </td>

                      {/* Used */}
                      <td className="py-3 px-3 text-right font-mono font-semibold text-amber-300">
                        {row.usedQty.toLocaleString()} <span className="text-[10px] text-slate-500">{row.unit}</span>
                      </td>

                      {/* Remaining */}
                      <td className="py-3 px-4 text-right">
                        <div
                          className={`font-mono font-black text-sm ${
                            row.status === 'Out of Stock'
                              ? 'text-rose-400'
                              : row.status === 'Low Stock'
                              ? 'text-amber-400'
                              : row.status === 'In Stock'
                              ? 'text-emerald-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {row.remainingQty.toLocaleString()}{' '}
                          <span className="text-[10px] font-normal text-slate-400">{row.unit}</span>
                        </div>
                        {row.receivedQty > 0 && (
                          <div className="w-24 ml-auto bg-slate-950 h-1.5 rounded-full mt-1 overflow-hidden border border-slate-800">
                            <div
                              className={`h-full rounded-full ${
                                row.status === 'Out of Stock'
                                  ? 'bg-rose-500'
                                  : row.status === 'Low Stock'
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${pctRemaining}%` }}
                            />
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">{getStatusBadge(row.status)}</td>

                      {/* Drum / Store */}
                      <td className="py-3 px-3 text-[11px]">
                        <div className="text-slate-200 font-medium">{row.drumNo || '—'}</div>
                        <div className="text-slate-400 text-[10px]">{row.storeLocation || '—'}</div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(row)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-semibold text-[11px] transition-colors"
                            title={canEdit ? 'Update Received / Used / Remaining Stock' : 'Staff login required to edit'}
                          >
                            {canEdit ? <Edit3 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                            <span>Update</span>
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleRemoveStockItem(row.id, row.cableType, row.conductorSize)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold text-[11px] transition-colors"
                              title="Remove cable item from Cable Stock (Admin Only)"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Cable Stock Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-700 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" />
                {editingRow.isNew ? 'Add New Cable Stock Item' : `Update Stock: ${editingRow.cableType} (${editingRow.conductorSize})`}
              </h3>
              <button
                onClick={() => setEditingRow(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cable Type *</label>
                  <input
                    type="text"
                    required
                    value={editingRow.cableType}
                    onChange={e => setEditingRow({ ...editingRow, cableType: e.target.value })}
                    placeholder="e.g. YFY, 2XWY"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Conductor Size *</label>
                  <input
                    type="text"
                    required
                    value={editingRow.conductorSize}
                    onChange={e => setEditingRow({ ...editingRow, conductorSize: e.target.value })}
                    placeholder="e.g. 1C x 500, 4C x 2.5"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-sky-300 mb-1">Received Stock</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingRow.receivedQty}
                    onChange={e => setEditingRow({ ...editingRow, receivedQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono font-bold focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-amber-300 mb-1">Used / Laid</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingRow.usedQty}
                    onChange={e => setEditingRow({ ...editingRow, usedQty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono font-bold focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Unit</label>
                  <select
                    value={editingRow.unit}
                    onChange={e => setEditingRow({ ...editingRow, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-semibold"
                  >
                    <option value="m">Meters (m)</option>
                    <option value="ft">Feet (ft)</option>
                    <option value="rolls">Rolls / Drums</option>
                  </select>
                </div>
              </div>

              {/* Live Remaining Preview */}
              <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Calculated Remaining Stock:</span>
                <span className="text-lg font-black font-mono text-emerald-400">
                  {((Number(editingRow.receivedQty) || 0) - (Number(editingRow.usedQty) || 0)).toLocaleString()} {editingRow.unit}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Low Stock Alert</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingRow.minThreshold}
                    onChange={e => setEditingRow({ ...editingRow, minThreshold: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Drum / Lot #</label>
                  <input
                    type="text"
                    value={editingRow.drumNo}
                    onChange={e => setEditingRow({ ...editingRow, drumNo: e.target.value })}
                    placeholder="e.g. Drum-04"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Store Location</label>
                  <input
                    type="text"
                    value={editingRow.storeLocation}
                    onChange={e => setEditingRow({ ...editingRow, storeLocation: e.target.value })}
                    placeholder="e.g. Yard A"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Remarks / Notes</label>
                <input
                  type="text"
                  value={editingRow.remarks}
                  onChange={e => setEditingRow({ ...editingRow, remarks: e.target.value })}
                  placeholder="Optional store or inspection note..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-slate-800">
                <div>
                  {isAdmin && !editingRow.isNew && editingRow.id && (
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = window.confirm(
                          `Remove "${editingRow.cableType} (${editingRow.conductorSize})" from Cable Stock?`
                        );
                        if (!ok) return;
                        const removed = await deleteCableStockItem(
                          editingRow.id!,
                          editingRow.cableType,
                          editingRow.conductorSize
                        );
                        if (removed) setEditingRow(null);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Item</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setEditingRow(null)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-black shadow-md shadow-amber-500/20"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving...' : 'Save Stock'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
