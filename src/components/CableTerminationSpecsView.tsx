import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportTableReportPdf } from '../utils/pdfExport';
import {
  ALL_TERMINATION_SPECS,
  TERMINATION_DOC_META,
  TerminationCabinet
} from '../data/cableTerminationSpecs';
import {
  Cable,
  Search,
  Download,
  FileText,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Info,
  X
} from 'lucide-react';

const CABINETS: { key: 'ALL' | TerminationCabinet; label: string; fullName: string }[] = [
  { key: 'ALL', label: 'All Cabinets', fullName: 'All Panels' },
  { key: 'GCC', label: 'GCC', fullName: 'Generator Control Cabinet' },
  { key: 'EMCC', label: 'EMCC', fullName: 'Engine Motor Control Center' },
  { key: 'CMCC', label: 'CMCC', fullName: 'Common Motor Control Center' },
  { key: 'BCC', label: 'BCC', fullName: 'Battery Control Cabinet' },
  { key: 'UCC', label: 'UCC', fullName: 'Utility Control Cabinet' }
];

export const CableTerminationSpecsView: React.FC = () => {
  const { isStaff, currentUser, settings, showToast } = useApp();
  const [selectedCabinet, setSelectedCabinet] = useState<'ALL' | TerminationCabinet>('ALL');
  const [cableTypeFilter, setCableTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['GCC-4']));
  const [showTagGuide, setShowTagGuide] = useState(false);

  const cabinetCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: ALL_TERMINATION_SPECS.length, GCC: 0, EMCC: 0, CMCC: 0, BCC: 0, UCC: 0 };
    for (const item of ALL_TERMINATION_SPECS) {
      counts[item.cabinet] = (counts[item.cabinet] || 0) + 1;
    }
    return counts;
  }, []);

  const uniqueCableTypes = useMemo(() => {
    const set = new Set(ALL_TERMINATION_SPECS.map(s => s.cableType));
    return Array.from(set).sort();
  }, []);

  const filteredSpecs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_TERMINATION_SPECS.filter(spec => {
      if (selectedCabinet !== 'ALL' && spec.cabinet !== selectedCabinet) return false;
      if (cableTypeFilter !== 'All' && spec.cableType !== cableTypeFilter) return false;
      if (q) {
        const cleanQ = q.replace(/^-/, '');
        const tagLower = spec.cableTag.toLowerCase();
        const tagMatchesWildcard =
          tagLower.includes('*') &&
          [1, 2, 3].some(n => {
            const expanded = tagLower.replace(/\*/g, String(n));
            return expanded.includes(q) || expanded.replace(/^-/, '').includes(cleanQ);
          });

        const headerMatch =
          tagLower.includes(q) ||
          tagLower.replace(/^-/, '').includes(cleanQ) ||
          tagMatchesWildcard ||
          spec.functionText.toLowerCase().includes(q) ||
          spec.cableType.toLowerCase().includes(q) ||
          spec.crossSection.toLowerCase().includes(q) ||
          spec.cabinet.toLowerCase().includes(q);
        const coreMatch = spec.cores.some(
          c =>
            c.fromLocation.toLowerCase().includes(q) ||
            c.fromTerminal.toLowerCase().includes(q) ||
            c.toTerminal.toLowerCase().includes(q) ||
            c.toLocation.toLowerCase().includes(q) ||
            c.functionText.toLowerCase().includes(q)
        );
        if (!headerMatch && !coreMatch) return false;
      }
      return true;
    });
  }, [selectedCabinet, cableTypeFilter, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAllVisible = () => {
    setExpandedIds(new Set(filteredSpecs.map(s => s.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const handleExportCsv = () => {
    const headers = [
      'Cabinet',
      'Page',
      'Cable Tag',
      'Conductors',
      'Cross-Section',
      'Cable Type',
      'Cable Function',
      'Core',
      'From Location',
      'From Terminal',
      'To Terminal',
      'To Location',
      'Core Function'
    ];
    const rows: string[][] = [];
    for (const spec of filteredSpecs) {
      for (const c of spec.cores) {
        rows.push([
          `"${spec.cabinet}"`,
          String(spec.page),
          `"${spec.cableTag}"`,
          `"${spec.conductors}"`,
          `"${spec.crossSection}"`,
          `"${spec.cableType}"`,
          `"${spec.functionText.replace(/"/g, '""')}"`,
          `"${c.core}"`,
          `"${c.fromLocation}"`,
          `"${c.fromTerminal}"`,
          `"${c.toTerminal}"`,
          `"${c.toLocation}"`,
          `"${c.functionText.replace(/"/g, '""')}"`
        ]);
      }
    }
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Cable_Termination_Spec_${selectedCabinet}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPdf = () => {
    const headers = [
      'Cabinet',
      'Pg',
      'Cable Tag',
      'Size / Type',
      'Core',
      'From Loc',
      'From Term',
      'To Term',
      'To Loc',
      'Function'
    ];
    const rows: (string | number)[][] = [];
    for (const spec of filteredSpecs) {
      for (const c of spec.cores) {
        rows.push([
          spec.cabinet,
          spec.page,
          spec.cableTag,
          `${spec.conductors}x${spec.crossSection} ${spec.cableType}`,
          c.core,
          c.fromLocation,
          c.fromTerminal,
          c.toTerminal,
          c.toLocation,
          c.functionText || spec.functionText
        ]);
      }
    }
    exportTableReportPdf({
      title: 'Cable Termination Specifications Report',
      subtitle: `Doc ${TERMINATION_DOC_META.docNo} Rev ${TERMINATION_DOC_META.revision} | Cabinet: ${selectedCabinet}`,
      projectTitle: settings.projectTitle,
      generatedBy: currentUser?.name,
      filename: `Cable_Termination_Spec_${selectedCabinet}_${new Date().toISOString().slice(0, 10)}.pdf`,
      orientation: 'landscape',
      summary: [
        { label: 'Cabinet Filter', value: selectedCabinet },
        { label: 'Cables Matched', value: String(filteredSpecs.length) },
        { label: 'Total Core Rows', value: String(rows.length) }
      ],
      headers,
      rows,
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 10, halign: 'center' }
      }
    });
    showToast(`Exported Termination Spec PDF (${filteredSpecs.length} cables)`, 'success');
  };

  const getCabinetBadgeStyle = (cabinet: TerminationCabinet) => {
    switch (cabinet) {
      case 'GCC':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'EMCC':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'CMCC':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'BCC':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'UCC':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card p-5 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Drawing No. {TERMINATION_DOC_META.drawingNo}
            </span>
            <span className="text-xs text-slate-400">{TERMINATION_DOC_META.revision}</span>
            <span className="text-xs text-slate-500">• Project: {TERMINATION_DOC_META.projectNo}</span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cable className="w-5 h-5 text-amber-400" />
            CABLE TERMINATION Spec
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {TERMINATION_DOC_META.projectDescription} — Engine: {TERMINATION_DOC_META.engineNoType}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowTagGuide(v => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${
              showTagGuide
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-amber-400" />
            <span>Tag Reading Rules</span>
          </button>
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-all"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV ({filteredSpecs.length})</span>
          </button>
          {isStaff && (
            <button
              onClick={handleExportPdf}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 border border-rose-500/50 text-white font-semibold rounded-xl text-xs transition-all shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF ({filteredSpecs.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Tag Reading Rules */}
      {showTagGuide && (
        <div className="glass-card p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 text-xs space-y-1.5">
          <div className="flex items-center justify-between font-bold text-amber-300 mb-1">
            <span>Example Sheet to Read Cable Tag (Wildcard * Notation)</span>
            <button onClick={() => setShowTagGuide(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          {TERMINATION_DOC_META.tagRules.map((rule, i) => (
            <div key={i} className="text-slate-300 font-mono text-[11px]">
              • {rule}
            </div>
          ))}
        </div>
      )}

      {/* Cabinet Selector Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {CABINETS.map(cab => (
          <button
            key={cab.key}
            onClick={() => setSelectedCabinet(cab.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
              selectedCabinet === cab.key
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
            }`}
            title={cab.fullName}
          >
            <span>{cab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                selectedCabinet === cab.key ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {cabinetCounts[cab.key] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="glass-card p-3.5 rounded-2xl border border-amber-500/25 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search Cable Tag (e.g. G1W01, B1W112A, -G*W01), Terminal (-XD8:61, +ECC-X39), Location, or Signal..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 text-xs font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 font-mono text-[11px]">
            Showing <strong className="text-amber-300">{filteredSpecs.length}</strong> / {ALL_TERMINATION_SPECS.length}
          </span>
          <select
            value={cableTypeFilter}
            onChange={e => setCableTypeFilter(e.target.value)}
            className="py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="All">All Cable Types</option>
            {uniqueCableTypes.map(t => (
              <option key={t} value={t}>
                Type: {t}
              </option>
            ))}
          </select>

          <button
            onClick={expandAllVisible}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold"
          >
            Collapse All
          </button>

          {(searchQuery || cableTypeFilter !== 'All' || selectedCabinet !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setCableTypeFilter('All');
                setSelectedCabinet('ALL');
              }}
              className="px-2.5 py-2 text-slate-400 hover:text-amber-300 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Termination Diagrams List */}
      <div className="space-y-2.5">
        {filteredSpecs.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl text-center text-slate-500 text-xs">
            No cable termination diagrams matched your search.
          </div>
        ) : (
          filteredSpecs.map(spec => {
            const isExpanded = expandedIds.has(spec.id) || (searchQuery.trim().length > 0 && filteredSpecs.length <= 15);
            return (
              <div
                key={spec.id}
                className="glass-card rounded-2xl border border-slate-800 overflow-hidden transition-all"
              >
                {/* Cable Summary Header */}
                <button
                  type="button"
                  onClick={() => toggleExpand(spec.id)}
                  className="w-full p-3.5 text-left flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-slate-900/50 transition-colors"
                >
                  <div className="flex items-start md:items-center gap-2.5 flex-wrap">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 md:mt-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5 md:mt-0" />
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getCabinetBadgeStyle(spec.cabinet)}`}
                    >
                      {spec.cabinet} • P.{spec.page}
                    </span>
                    <span className="font-mono font-black text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5 rounded-lg text-xs">
                      {spec.cableTag}
                    </span>
                    <span className="text-xs font-semibold text-white">{spec.functionText}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono shrink-0 pl-6 md:pl-0">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                      {spec.conductors} {spec.crossSection}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 font-bold">
                      {spec.cableType}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300">
                      {spec.cores.length} cores
                    </span>
                  </div>
                </button>

                {/* Core-by-Core Termination Table */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/60 overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 font-bold">
                        <tr>
                          <th className="py-2.5 px-3 w-16 text-center">Core</th>
                          <th className="py-2.5 px-3">From Location</th>
                          <th className="py-2.5 px-3">From Terminal</th>
                          <th className="py-2.5 px-2 w-8 text-center"></th>
                          <th className="py-2.5 px-3">To Terminal</th>
                          <th className="py-2.5 px-3">To Location</th>
                          <th className="py-2.5 px-3">Function Text</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {spec.cores.map((c, idx) => (
                          <tr key={`${spec.id}-${c.core}-${idx}`} className="hover:bg-slate-900/40">
                            <td className="py-2 px-3 text-center font-mono font-bold text-amber-300">{c.core}</td>
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-300">{c.fromLocation}</td>
                            <td className="py-2 px-3 font-mono text-[11px] font-bold text-sky-300">{c.fromTerminal}</td>
                            <td className="py-2 px-2 text-center text-slate-500">
                              <ArrowRight className="w-3 h-3 inline" />
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] font-bold text-emerald-300">{c.toTerminal}</td>
                            <td className="py-2 px-3 font-mono text-[11px] text-slate-300">{c.toLocation}</td>
                            <td className="py-2 px-3 text-slate-200 text-[11px]">{c.functionText}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
