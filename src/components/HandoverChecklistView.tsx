import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportTableReportPdf } from '../utils/pdfExport';
import { STAFF_MEMBERS } from '../types';
import {
  HANDOVER_DOC_META,
  HandoverStatus,
  PunchItemStatus
} from '../data/handoverChecklist';
import {
  ClipboardCheck,
  AlertTriangle,
  Search,
  Download,
  FileText,
  CheckCircle2,
  Clock,
  MinusCircle,
  RotateCcw,
  Check,
  X,
  PenTool
} from 'lucide-react';

type SubTab = 'checklist' | 'punchlist';

const SUPPLIED_BY_OPTIONS = ['BEAS', 'MSIL', 'VEL', 'BEAS/MSIL', 'VEL-Bergen', 'AKIJ'];
const HANDOVER_STATUS_OPTIONS: HandoverStatus[] = ['Completed', 'Punch Items', 'Pending', 'N/A'];
const PUNCH_RESPONSIBLE_OPTIONS = ['VEL', 'VEL-Bergen', 'AKIJ', 'Bergen', 'VEL-AKIJ', 'MSIL', ''];
const PUNCH_STATUS_OPTIONS: { value: PunchItemStatus; label: string }[] = [
  { value: 'Open', label: 'Open' },
  { value: 'In progress', label: 'In progress' },
  { value: 'Closed', label: 'Closed' },
  { value: '', label: '-' }
];

const getStaffInitials = (name: string): string => {
  const parts = name.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const VEL_SIGN_OPTIONS = STAFF_MEMBERS.map(s => ({
  initials: getStaffInitials(s.name),
  label: `${getStaffInitials(s.name)} — ${s.name}`
}));

const AKIJ_SIGN_OPTIONS = [
  { initials: 'AKIJ Rep', label: 'AKIJ Rep (Signed)' },
  { initials: 'MSIL Rep', label: 'MSIL Rep (Signed)' },
  { initials: 'Client OK', label: 'Client OK' }
];

export const HandoverChecklistView: React.FC = () => {
  const {
    handoverChecklist,
    handoverPunchList,
    updateHandoverChecklistItem,
    updatePunchListItem,
    isStaff,
    currentUser,
    settings,
    showToast
  } = useApp();

  const [subTab, setSubTab] = useState<SubTab>('checklist');
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [partyFilter, setPartyFilter] = useState('All');

  const currentInitials = currentUser ? getStaffInitials(currentUser.name) : '';

  const sections = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of handoverChecklist) {
      if (!map.has(item.sectionCode)) {
        map.set(item.sectionCode, `${item.sectionCode} - ${item.sectionTitle}`);
      }
    }
    return Array.from(map.entries());
  }, [handoverChecklist]);

  const suppliers = useMemo(() => {
    const set = new Set(handoverChecklist.map(i => i.suppliedBy).filter(Boolean));
    return Array.from(set).sort();
  }, [handoverChecklist]);

  const responsibles = useMemo(() => {
    const set = new Set(handoverPunchList.map(i => i.responsible).filter(Boolean));
    return Array.from(set).sort();
  }, [handoverPunchList]);

  const checklistStats = useMemo(() => {
    const total = handoverChecklist.length;
    const completed = handoverChecklist.filter(i => i.status === 'Completed').length;
    const punchItems = handoverChecklist.filter(i => i.status === 'Punch Items').length;
    const pending = handoverChecklist.filter(i => i.status === 'Pending').length;
    const na = handoverChecklist.filter(i => i.status === 'N/A').length;
    return { total, completed, punchItems, pending, na };
  }, [handoverChecklist]);

  const punchStats = useMemo(() => {
    const total = handoverPunchList.length;
    const open = handoverPunchList.filter(i => i.status === 'Open').length;
    const inProgress = handoverPunchList.filter(i => i.status === 'In progress').length;
    const closed = handoverPunchList.filter(i => i.status === 'Closed').length;
    return { total, open, inProgress, closed };
  }, [handoverPunchList]);

  const filteredChecklist = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return handoverChecklist.filter(item => {
      if (sectionFilter !== 'All' && item.sectionCode !== sectionFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (partyFilter !== 'All' && item.suppliedBy !== partyFilter) return false;
      if (q) {
        const hay = `${item.slNo} ${item.matrixRef} ${item.sectionTitle} ${item.subsectionTitle} ${item.description} ${item.suppliedBy} ${item.matrixRemarks} ${item.status} ${item.velInitials || ''} ${item.akijInitials || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [handoverChecklist, searchQuery, sectionFilter, statusFilter, partyFilter]);

  const filteredPunchList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return handoverPunchList.filter(item => {
      if (statusFilter !== 'All') {
        if (statusFilter === 'Unspecified' && item.status !== '') return false;
        if (statusFilter !== 'Unspecified' && item.status !== statusFilter) return false;
      }
      if (partyFilter !== 'All' && item.responsible !== partyFilter) return false;
      if (q) {
        const hay = `${item.slNo} ${item.matrixRef} ${item.description} ${item.observation} ${item.responsible} ${item.status} ${item.velInitials || ''} ${item.akijInitials || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [handoverPunchList, searchQuery, statusFilter, partyFilter]);

  const handleTabSwitch = (tab: SubTab) => {
    setSubTab(tab);
    setSectionFilter('All');
    setStatusFilter('All');
    setPartyFilter('All');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSectionFilter('All');
    setStatusFilter('All');
    setPartyFilter('All');
  };

  const getChecklistStatusSelectClass = (status: HandoverStatus) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Punch Items':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Pending':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getPunchStatusSelectClass = (status: PunchItemStatus) => {
    switch (status) {
      case 'Open':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'In progress':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'Closed':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getChecklistStatusBadge = (status: HandoverStatus) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" /> Completed
          </span>
        );
      case 'Punch Items':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 whitespace-nowrap">
            <AlertTriangle className="w-3 h-3" /> Punch Items
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 whitespace-nowrap">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-slate-800 text-slate-400 border border-slate-700 whitespace-nowrap">
            <MinusCircle className="w-3 h-3" /> N/A
          </span>
        );
    }
  };

  const getPunchStatusBadge = (status: PunchItemStatus) => {
    switch (status) {
      case 'Open':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 whitespace-nowrap">
            <AlertTriangle className="w-3 h-3" /> Open
          </span>
        );
      case 'In progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 whitespace-nowrap">
            <Clock className="w-3 h-3" /> In progress
          </span>
        );
      case 'Closed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" /> Closed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-slate-800 text-slate-400 border border-slate-700 whitespace-nowrap">
            -
          </span>
        );
    }
  };

  const handleVelSignChange = async (
    type: 'checklist' | 'punchlist',
    slNo: number,
    value: string
  ) => {
    const patch = { velInitials: value };
    if (type === 'checklist') {
      await updateHandoverChecklistItem(slNo, patch);
    } else {
      await updatePunchListItem(slNo, patch);
    }
    if (value) showToast(`VEL Rep. signed (${value})`, 'success');
  };

  const handleAkijSignChange = async (
    type: 'checklist' | 'punchlist',
    slNo: number,
    value: string
  ) => {
    let finalVal = value;
    if (value === '__CUSTOM__') {
      const entered = window.prompt('Enter AKIJ Rep. Initials / Name:');
      if (!entered || !entered.trim()) return;
      finalVal = entered.trim();
    }
    const patch = { akijInitials: finalVal };
    if (type === 'checklist') {
      await updateHandoverChecklistItem(slNo, patch);
    } else {
      await updatePunchListItem(slNo, patch);
    }
    if (finalVal) showToast(`AKIJ Rep. signed (${finalVal})`, 'success');
  };

  const handleExportCsv = () => {
    if (subTab === 'checklist') {
      const headers = [
        'Sl. No.',
        'Matrix Ref.',
        'Section',
        'Subsection',
        'Description',
        'Qty (per matrix)',
        'Supplied By',
        'Design',
        'Supply',
        'Install.',
        'Supervision',
        'Matrix Remarks',
        'Status',
        'Completion Date',
        'VEL Rep. Initials',
        'AKIJ Rep. Initials'
      ];
      const rows = filteredChecklist.map(i => [
        i.slNo,
        `"${i.matrixRef}"`,
        `"${i.sectionCode} - ${i.sectionTitle}"`,
        `"${i.subsectionCode} - ${i.subsectionTitle}"`,
        `"${i.description.replace(/"/g, '""')}"`,
        `"${i.qty}"`,
        `"${i.suppliedBy}"`,
        i.design ? 'X' : '',
        i.supply ? 'X' : '',
        i.install ? 'X' : '',
        i.supervision ? 'X' : '',
        `"${i.matrixRemarks.replace(/"/g, '""')}"`,
        `"${i.status}"`,
        `"${i.completionDate || ''}"`,
        `"${i.velInitials || ''}"`,
        `"${i.akijInitials || ''}"`
      ]);
      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csv));
      link.setAttribute('download', `VEL_Handover_Checklist_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Exported Handover Checklist CSV (${filteredChecklist.length} items)`, 'success');
    } else {
      const headers = [
        'Sl.',
        'Matrix Ref.',
        'Description of Item',
        'Observation / Defect',
        'Responsible',
        'Status',
        'Completion Date',
        'VEL Rep. Initials',
        'AKIJ Rep. Initials'
      ];
      const rows = filteredPunchList.map(i => [
        i.slNo,
        `"${i.matrixRef}"`,
        `"${i.description.replace(/"/g, '""')}"`,
        `"${i.observation.replace(/"/g, '""')}"`,
        `"${i.responsible}"`,
        `"${i.status}"`,
        `"${i.completionDate || ''}"`,
        `"${i.velInitials || ''}"`,
        `"${i.akijInitials || ''}"`
      ]);
      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csv));
      link.setAttribute('download', `Project_Punch_List_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Exported Project Punch List CSV (${filteredPunchList.length} items)`, 'success');
    }
  };

  const handleExportPdf = () => {
    if (subTab === 'checklist') {
      exportTableReportPdf({
        title: 'Project Handover Checklist (VEL Scope Matrix)',
        subtitle: `${HANDOVER_DOC_META.customer} | Ref: ${HANDOVER_DOC_META.scopeMatrixRef} | ${HANDOVER_DOC_META.engines}`,
        projectTitle: settings.projectTitle,
        generatedBy: currentUser?.name,
        filename: `VEL_Handover_Checklist_${new Date().toISOString().slice(0, 10)}.pdf`,
        orientation: 'landscape',
        summary: [
          { label: 'Shown', value: String(filteredChecklist.length) },
          { label: 'Completed', value: String(checklistStats.completed) },
          { label: 'Punch Items', value: String(checklistStats.punchItems) },
          { label: 'Pending', value: String(checklistStats.pending) },
          { label: 'N/A', value: String(checklistStats.na) }
        ],
        headers: ['Sl.', 'Ref.', 'Description', 'Qty', 'By', 'D', 'S', 'I', 'Sup', 'Status', 'Date', 'VEL Sign', 'AKIJ Sign'],
        rows: filteredChecklist.map(i => [
          i.slNo,
          i.matrixRef,
          i.description,
          i.qty || '-',
          i.suppliedBy,
          i.design ? 'X' : '',
          i.supply ? 'X' : '',
          i.install ? 'X' : '',
          i.supervision ? 'X' : '',
          i.status,
          i.completionDate || '-',
          i.velInitials || '-',
          i.akijInitials || '-'
        ]),
        columnStyles: {
          0: { cellWidth: 9, halign: 'center' },
          1: { cellWidth: 15 },
          5: { cellWidth: 6, halign: 'center' },
          6: { cellWidth: 6, halign: 'center' },
          7: { cellWidth: 6, halign: 'center' },
          8: { cellWidth: 8, halign: 'center' }
        }
      });
      showToast(`Exported Handover Checklist PDF (${filteredChecklist.length} items)`, 'success');
    } else {
      exportTableReportPdf({
        title: 'Project Punch List',
        subtitle: `${HANDOVER_DOC_META.customer} | Ref: ${HANDOVER_DOC_META.scopeMatrixRef}`,
        projectTitle: settings.projectTitle,
        generatedBy: currentUser?.name,
        filename: `Project_Punch_List_${new Date().toISOString().slice(0, 10)}.pdf`,
        orientation: 'landscape',
        summary: [
          { label: 'Items Shown', value: String(filteredPunchList.length) },
          { label: 'Open', value: String(punchStats.open) },
          { label: 'In Progress', value: String(punchStats.inProgress) },
          { label: 'Closed', value: String(punchStats.closed) }
        ],
        headers: ['Sl.', 'Ref.', 'Description', 'Observation / Defect', 'Responsible', 'Status', 'Date', 'VEL Sign', 'AKIJ Sign'],
        rows: filteredPunchList.map(i => [
          i.slNo,
          i.matrixRef,
          i.description,
          i.observation || '-',
          i.responsible || '-',
          i.status || '-',
          i.completionDate || '-',
          i.velInitials || '-',
          i.akijInitials || '-'
        ]),
        columnStyles: {
          0: { cellWidth: 9, halign: 'center' },
          1: { cellWidth: 16 }
        }
      });
      showToast(`Exported Project Punch List PDF (${filteredPunchList.length} items)`, 'success');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card p-5 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/40 shrink-0">
            <ClipboardCheck className="w-6 h-6 stroke-slate-950" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
              VEL Project Handover Checklist &amp; Punch List
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Customer: <span className="text-slate-200 font-semibold">{HANDOVER_DOC_META.customer}</span> • Ref:{' '}
              <span className="font-mono text-amber-300">{HANDOVER_DOC_META.scopeMatrixRef}</span> • Engines:{' '}
              <span className="text-slate-200 font-semibold">{HANDOVER_DOC_META.engines}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => handleTabSwitch('checklist')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                subTab === 'checklist'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Handover Checklist ({checklistStats.total})
            </button>
            <button
              onClick={() => handleTabSwitch('punchlist')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                subTab === 'punchlist'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Project Punch List</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                subTab === 'punchlist' ? 'bg-slate-950/20 text-slate-950' : 'bg-rose-500/20 text-rose-300'
              }`}>
                {punchStats.total}
              </span>
            </button>
          </div>

          {isStaff && (
            <>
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

      {/* KPI Cards */}
      {subTab === 'checklist' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Scope Items</div>
            <div className="text-2xl font-black text-white font-mono mt-1">{checklistStats.total}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Sections A, B, C, E, F, G</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-emerald-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Completed</div>
            <div className="text-2xl font-black text-emerald-300 font-mono mt-1">{checklistStats.completed}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">
              {Math.round((checklistStats.completed / checklistStats.total) * 100)}% of total
            </div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-amber-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Punch Items</div>
            <div className="text-2xl font-black text-amber-300 font-mono mt-1">{checklistStats.punchItems}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Tracked in Punch List</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-rose-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Pending</div>
            <div className="text-2xl font-black text-rose-300 font-mono mt-1">{checklistStats.pending}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Awaiting completion</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-slate-700">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">N/A</div>
            <div className="text-2xl font-black text-slate-300 font-mono mt-1">{checklistStats.na}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Not applicable</div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="glass-card p-4 rounded-2xl border border-slate-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Punch Items</div>
            <div className="text-2xl font-black text-white font-mono mt-1">{punchStats.total}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">From Handover Annex</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-rose-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Open</div>
            <div className="text-2xl font-black text-rose-300 font-mono mt-1">{punchStats.open}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Action required</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-sky-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">In Progress</div>
            <div className="text-2xl font-black text-sky-300 font-mono mt-1">{punchStats.inProgress}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Ongoing rectification</div>
          </div>
          <div className="glass-card p-4 rounded-2xl border border-emerald-500/20">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Closed</div>
            <div className="text-2xl font-black text-emerald-300 font-mono mt-1">{punchStats.closed}</div>
            <div className="text-[10.5px] text-slate-400 mt-0.5">Resolved items</div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              subTab === 'checklist'
                ? 'Search Matrix Ref (e.g. C.3.1), Description, Supplied By, Remarks...'
                : 'Search Matrix Ref, Item, Observation / Defect, Responsible...'
            }
            className="w-full pl-10 pr-8 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {subTab === 'checklist' && (
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 font-semibold focus:outline-none focus:border-amber-400"
          >
            <option value="All">All Sections ({sections.length})</option>
            {sections.map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 font-semibold focus:outline-none focus:border-amber-400"
        >
          <option value="All">All Statuses</option>
          {subTab === 'checklist' ? (
            <>
              <option value="Completed">Completed</option>
              <option value="Punch Items">Punch Items</option>
              <option value="Pending">Pending</option>
              <option value="N/A">N/A</option>
            </>
          ) : (
            <>
              <option value="Open">Open</option>
              <option value="In progress">In progress</option>
              <option value="Closed">Closed</option>
              <option value="Unspecified">Unspecified</option>
            </>
          )}
        </select>

        <select
          value={partyFilter}
          onChange={(e) => setPartyFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 font-semibold focus:outline-none focus:border-amber-400"
        >
          <option value="All">{subTab === 'checklist' ? 'Supplied By: All' : 'Responsible: All'}</option>
          {(subTab === 'checklist' ? suppliers : responsibles).map(p => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        {(searchQuery || sectionFilter !== 'All' || statusFilter !== 'All' || partyFilter !== 'All') && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Table Content */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
        {subTab === 'checklist' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-2.5 font-bold text-center w-10">Sl.</th>
                  <th className="py-3 px-2.5 font-bold w-20">Matrix Ref.</th>
                  <th className="py-3 px-3 font-bold min-w-[230px]">Description</th>
                  <th className="py-3 px-2.5 font-bold w-24">Qty</th>
                  <th className="py-3 px-2.5 font-bold w-28">Supplied By</th>
                  <th className="py-3 px-1.5 font-bold text-center w-9" title="Design">Des</th>
                  <th className="py-3 px-1.5 font-bold text-center w-9" title="Supply">Sup</th>
                  <th className="py-3 px-1.5 font-bold text-center w-9" title="Install">Ins</th>
                  <th className="py-3 px-1.5 font-bold text-center w-10" title="Supervision">Supv</th>
                  <th className="py-3 px-2.5 font-bold min-w-[140px]">Matrix Remarks</th>
                  <th className="py-3 px-2.5 font-bold w-32">Status</th>
                  <th className="py-3 px-2.5 font-bold w-32">Completion Date</th>
                  <th className="py-3 px-2.5 font-bold w-32">VEL Rep. Initials</th>
                  <th className="py-3 px-2.5 font-bold w-32">AKIJ Rep. Initials</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredChecklist.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="py-10 text-center text-slate-400">
                      No handover checklist items match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredChecklist.map(item => (
                    <tr key={item.slNo} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2.5 px-2.5 text-center font-mono text-slate-400">{item.slNo}</td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-amber-300">{item.matrixRef}</td>
                      <td className="py-2.5 px-3 text-slate-100">
                        <div className="font-medium">{item.description}</div>
                        <div className="text-[10.5px] text-slate-500 mt-0.5">
                          {item.sectionCode} ({item.subsectionCode} {item.subsectionTitle})
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-300">{item.qty || '-'}</td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.suppliedBy}
                            onChange={(e) => updateHandoverChecklistItem(item.slNo, { suppliedBy: e.target.value })}
                            className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-[11px] font-semibold text-slate-200 focus:outline-none focus:border-amber-400"
                          >
                            {!SUPPLIED_BY_OPTIONS.includes(item.suppliedBy) && (
                              <option value={item.suppliedBy}>{item.suppliedBy}</option>
                            )}
                            {SUPPLIED_BY_OPTIONS.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-semibold text-slate-200">{item.suppliedBy}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">
                        {item.design && <Check className="w-3.5 h-3.5 text-rose-400 mx-auto stroke-[3]" />}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">
                        {item.supply && <Check className="w-3.5 h-3.5 text-rose-400 mx-auto stroke-[3]" />}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">
                        {item.install && <Check className="w-3.5 h-3.5 text-rose-400 mx-auto stroke-[3]" />}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">
                        {item.supervision && <Check className="w-3.5 h-3.5 text-rose-400 mx-auto stroke-[3]" />}
                      </td>
                      <td className="py-2.5 px-2.5 text-slate-300">{item.matrixRemarks || '-'}</td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.status}
                            onChange={(e) => updateHandoverChecklistItem(item.slNo, { status: e.target.value as HandoverStatus })}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${getChecklistStatusSelectClass(item.status)}`}
                          >
                            {HANDOVER_STATUS_OPTIONS.map(opt => (
                              <option key={opt} value={opt} className="bg-slate-950 text-slate-200">
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          getChecklistStatusBadge(item.status)
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <input
                            type="date"
                            value={item.completionDate || ''}
                            onChange={(e) => updateHandoverChecklistItem(item.slNo, { completionDate: e.target.value })}
                            className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-[11px] font-mono text-slate-200 focus:outline-none focus:border-amber-400"
                          />
                        ) : (
                          <span className="font-mono text-slate-300">{item.completionDate || '-'}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.velInitials || ''}
                            onChange={(e) => handleVelSignChange('checklist', item.slNo, e.target.value)}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${
                              item.velInitials
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-950 text-slate-400 border-slate-700'
                            }`}
                          >
                            <option value="" className="bg-slate-950 text-slate-400">Sign...</option>
                            {currentInitials && (
                              <option value={currentInitials} className="bg-slate-950 text-amber-300 font-bold">
                                ✓ Sign ({currentInitials})
                              </option>
                            )}
                            {VEL_SIGN_OPTIONS.map(opt => (
                              <option key={opt.initials} value={opt.initials} className="bg-slate-950 text-slate-200">
                                {opt.label}
                              </option>
                            ))}
                            {item.velInitials && (
                              <option value="" className="bg-slate-950 text-rose-400">Clear Sign</option>
                            )}
                          </select>
                        ) : item.velInitials ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono font-bold text-[10.5px]">
                            <PenTool className="w-2.5 h-2.5" /> {item.velInitials}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.akijInitials || ''}
                            onChange={(e) => handleAkijSignChange('checklist', item.slNo, e.target.value)}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${
                              item.akijInitials
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-slate-950 text-slate-400 border-slate-700'
                            }`}
                          >
                            <option value="" className="bg-slate-950 text-slate-400">Sign...</option>
                            {item.akijInitials &&
                              !AKIJ_SIGN_OPTIONS.some(o => o.initials === item.akijInitials) && (
                                <option value={item.akijInitials} className="bg-slate-950 text-amber-300">
                                  {item.akijInitials}
                                </option>
                              )}
                            {AKIJ_SIGN_OPTIONS.map(opt => (
                              <option key={opt.initials} value={opt.initials} className="bg-slate-950 text-slate-200">
                                {opt.label}
                              </option>
                            ))}
                            <option value="__CUSTOM__" className="bg-slate-950 text-sky-300">Custom Initials...</option>
                            {item.akijInitials && (
                              <option value="" className="bg-slate-950 text-rose-400">Clear Sign</option>
                            )}
                          </select>
                        ) : item.akijInitials ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono font-bold text-[10.5px]">
                            <PenTool className="w-2.5 h-2.5" /> {item.akijInitials}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-2.5 font-bold text-center w-10">Sl.</th>
                  <th className="py-3 px-2.5 font-bold w-20">Matrix Ref.</th>
                  <th className="py-3 px-3 font-bold min-w-[220px]">Description of Item</th>
                  <th className="py-3 px-3 font-bold min-w-[240px]">Observation / Defect</th>
                  <th className="py-3 px-2.5 font-bold w-32">Responsible</th>
                  <th className="py-3 px-2.5 font-bold w-32">Status</th>
                  <th className="py-3 px-2.5 font-bold w-32">Completion Date</th>
                  <th className="py-3 px-2.5 font-bold w-32">VEL Rep. Initials</th>
                  <th className="py-3 px-2.5 font-bold w-32">AKIJ Rep. Initials</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredPunchList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400">
                      No punch list items match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredPunchList.map(item => (
                    <tr key={item.slNo} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-2.5 px-2.5 text-center font-mono text-slate-400">{item.slNo}</td>
                      <td className="py-2.5 px-2.5 font-mono font-bold text-amber-300">{item.matrixRef}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-100">{item.description}</td>
                      <td className="py-2.5 px-3 text-slate-300">{item.observation || '-'}</td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.responsible}
                            onChange={(e) => updatePunchListItem(item.slNo, { responsible: e.target.value })}
                            className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-[11px] font-semibold text-slate-200 focus:outline-none focus:border-amber-400"
                          >
                            {!PUNCH_RESPONSIBLE_OPTIONS.includes(item.responsible) && (
                              <option value={item.responsible}>{item.responsible}</option>
                            )}
                            {PUNCH_RESPONSIBLE_OPTIONS.map(opt => (
                              <option key={opt || '__empty'} value={opt}>
                                {opt || '-'}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-semibold text-slate-200">{item.responsible || '-'}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.status}
                            onChange={(e) => updatePunchListItem(item.slNo, { status: e.target.value as PunchItemStatus })}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${getPunchStatusSelectClass(item.status)}`}
                          >
                            {PUNCH_STATUS_OPTIONS.map(opt => (
                              <option key={opt.value || '__empty'} value={opt.value} className="bg-slate-950 text-slate-200">
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          getPunchStatusBadge(item.status)
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <input
                            type="date"
                            value={item.completionDate || ''}
                            onChange={(e) => updatePunchListItem(item.slNo, { completionDate: e.target.value })}
                            className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-[11px] font-mono text-slate-200 focus:outline-none focus:border-amber-400"
                          />
                        ) : (
                          <span className="font-mono text-slate-300">{item.completionDate || '-'}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.velInitials || ''}
                            onChange={(e) => handleVelSignChange('punchlist', item.slNo, e.target.value)}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${
                              item.velInitials
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-950 text-slate-400 border-slate-700'
                            }`}
                          >
                            <option value="" className="bg-slate-950 text-slate-400">Sign...</option>
                            {currentInitials && (
                              <option value={currentInitials} className="bg-slate-950 text-amber-300 font-bold">
                                ✓ Sign ({currentInitials})
                              </option>
                            )}
                            {VEL_SIGN_OPTIONS.map(opt => (
                              <option key={opt.initials} value={opt.initials} className="bg-slate-950 text-slate-200">
                                {opt.label}
                              </option>
                            ))}
                            {item.velInitials && (
                              <option value="" className="bg-slate-950 text-rose-400">Clear Sign</option>
                            )}
                          </select>
                        ) : item.velInitials ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono font-bold text-[10.5px]">
                            <PenTool className="w-2.5 h-2.5" /> {item.velInitials}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5">
                        {isStaff ? (
                          <select
                            value={item.akijInitials || ''}
                            onChange={(e) => handleAkijSignChange('punchlist', item.slNo, e.target.value)}
                            className={`w-full px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none focus:border-amber-400 ${
                              item.akijInitials
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-slate-950 text-slate-400 border-slate-700'
                            }`}
                          >
                            <option value="" className="bg-slate-950 text-slate-400">Sign...</option>
                            {item.akijInitials &&
                              !AKIJ_SIGN_OPTIONS.some(o => o.initials === item.akijInitials) && (
                                <option value={item.akijInitials} className="bg-slate-950 text-amber-300">
                                  {item.akijInitials}
                                </option>
                              )}
                            {AKIJ_SIGN_OPTIONS.map(opt => (
                              <option key={opt.initials} value={opt.initials} className="bg-slate-950 text-slate-200">
                                {opt.label}
                              </option>
                            ))}
                            <option value="__CUSTOM__" className="bg-slate-950 text-sky-300">Custom Initials...</option>
                            {item.akijInitials && (
                              <option value="" className="bg-slate-950 text-rose-400">Clear Sign</option>
                            )}
                          </select>
                        ) : item.akijInitials ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono font-bold text-[10.5px]">
                            <PenTool className="w-2.5 h-2.5" /> {item.akijInitials}
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
