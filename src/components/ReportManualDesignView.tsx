import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useApp } from '../context/AppContext';
import { DocumentCategory, ProjectDocument } from '../types';
import { exportTableReportPdf } from '../utils/pdfExport';
import {
  FolderOpen,
  Upload,
  Download,
  Trash2,
  FileText,
  BookOpen,
  Compass,
  Search,
  X,
  Eye,
  Plus,
  File as FileIcon,
  Lock,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Hand,
  RotateCw,
  Printer,
  ChevronUp,
  ChevronDown,
  MoveHorizontal
} from 'lucide-react';

try {
  if (typeof window !== 'undefined' && pdfWorkerUrl) {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
} catch (e) {}

const CATEGORIES: { key: 'All' | DocumentCategory; label: string }[] = [
  { key: 'All', label: 'All Files' },
  { key: 'Report', label: 'Report' },
  { key: 'Manual', label: 'Manual' },
  { key: 'Design', label: 'Design' }
];

const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getFileExtension = (fileName: string): string => {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  return parts[parts.length - 1].toUpperCase().slice(0, 6);
};

export const ReportManualDesignView: React.FC = () => {
  const {
    projectDocuments,
    uploadProjectDocument,
    getProjectDocumentDataUrl,
    deleteProjectDocument,
    isStaff,
    currentUser,
    settings,
    showToast
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  const [selectedCategory, setSelectedCategory] = useState<'All' | DocumentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Report');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Same-tab resizable PDF / Image preview modal state
  const [previewState, setPreviewState] = useState<{
    doc: ProjectDocument;
    blobUrl: string;
    bytes: Uint8Array | null;
    isImage: boolean;
  } | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [modalSize, setModalSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? Math.min(960, Math.floor(window.innerWidth * 0.9)) : 920,
    height: typeof window !== 'undefined' ? Math.floor(window.innerHeight * 0.82) : 640
  }));
  const [pdfZoom, setPdfZoom] = useState(1.25);
  const [pdfRotation, setPdfRotation] = useState(0);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [currentPdfPage, setCurrentPdfPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [pdfRenderError, setPdfRenderError] = useState(false);
  const [isRenderingPdf, setIsRenderingPdf] = useState(false);
  const [isPanMode, setIsPanMode] = useState(true);
  const [isPanning, setIsPanning] = useState(false);
  const pdfCanvasContainerRef = useRef<HTMLDivElement | null>(null);
  const pdfScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pdfPageElementsRef = useRef<HTMLDivElement[]>([]);
  const pdfBaseSizeRef = useRef<{ width: number; height: number } | null>(null);
  const lastScrollRatioRef = useRef<{ y: number; x: number }>({ y: 0, x: 0.5 });
  const isRenderingPdfRef = useRef(false);
  const autoFitOnOpenRef = useRef(false);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const [isMobileScreen, setIsMobileScreen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobileScreen(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!previewState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePreview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewState]);

  const startResizeDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = modalSize.width;
    const startH = modalSize.height;

    const onMove = (ev: PointerEvent) => {
      const nextW = Math.max(340, Math.min(window.innerWidth * 0.96, startW + (ev.clientX - startX)));
      const nextH = Math.max(280, Math.min(window.innerHeight * 0.94, startH + (ev.clientY - startY)));
      setModalSize({ width: Math.round(nextW), height: Math.round(nextH) });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startPanDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (!isPanMode && e.button !== 1) return;
    const container = pdfScrollContainerRef.current;
    if (!container) return;
    // Do not hijack clicks on scrollbars
    if (
      e.clientX > container.getBoundingClientRect().left + container.clientWidth ||
      e.clientY > container.getBoundingClientRect().top + container.clientHeight
    ) {
      return;
    }
    e.preventDefault();
    setIsPanning(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startScrollLeft = container.scrollLeft;
    const startScrollTop = container.scrollTop;

    const onMove = (ev: PointerEvent) => {
      container.scrollLeft = startScrollLeft - (ev.clientX - startX);
      container.scrollTop = startScrollTop - (ev.clientY - startY);
    };
    const onUp = () => {
      setIsPanning(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Ctrl + Mouse Wheel zoom inside PDF viewer
  useEffect(() => {
    const el = pdfScrollContainerRef.current;
    if (!el || !previewState || previewState.isImage) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      const step = e.deltaY < 0 ? 0.15 : -0.15;
      setPdfZoom(z => Math.min(3.0, Math.max(0.2, Number((z + step).toFixed(2)))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [previewState]);

  // Mobile two-finger pinch-to-zoom inside PDF viewer
  useEffect(() => {
    const el = pdfScrollContainerRef.current;
    if (!el || !previewState || previewState.isImage) return;

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchStartRef.current = {
          dist: getTouchDist(e.touches[0], e.touches[1]),
          zoom: pdfZoom
        };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartRef.current) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const ratio = dist / Math.max(1, pinchStartRef.current.dist);
        const nextZoom = Math.min(3.0, Math.max(0.2, Number((pinchStartRef.current.zoom * ratio).toFixed(2))));
        setPdfZoom(nextZoom);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStartRef.current = null;
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [previewState, pdfZoom]);

  useEffect(() => {
    return () => {
      if (previewState?.blobUrl && previewState.blobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewState.blobUrl);
      }
    };
  }, [previewState]);

  // Render PDF pages to canvas via pdfjs-dist for reliable same-tab viewing across all browsers
  useEffect(() => {
    if (!previewState || previewState.isImage || !previewState.bytes) return;
    let cancelled = false;
    const container = pdfCanvasContainerRef.current;
    if (!container) return;

    const scrollEl = pdfScrollContainerRef.current;
    const savedRatioY =
      !isRenderingPdfRef.current && scrollEl && scrollEl.scrollHeight > 0 && pdfPageElementsRef.current.length > 0
        ? scrollEl.scrollTop / Math.max(1, scrollEl.scrollHeight)
        : lastScrollRatioRef.current.y;
    const savedRatioX =
      !isRenderingPdfRef.current && scrollEl && scrollEl.scrollWidth > scrollEl.clientWidth && pdfPageElementsRef.current.length > 0
        ? (scrollEl.scrollLeft + scrollEl.clientWidth / 2) / scrollEl.scrollWidth
        : lastScrollRatioRef.current.x;
    lastScrollRatioRef.current = { y: savedRatioY, x: savedRatioX };

    let activeLoadingTask: any = null;
    let activePdfDoc: any = null;

    const renderPdf = async () => {
      isRenderingPdfRef.current = true;
      setIsRenderingPdf(true);
      setPdfRenderError(false);
      container.innerHTML = '';
      pdfPageElementsRef.current = [];
      try {
        activeLoadingTask = pdfjsLib.getDocument({ data: previewState.bytes!.slice() });
        const pdf = await activeLoadingTask.promise;
        activePdfDoc = pdf;
        if (cancelled) return;
        setPdfPageCount(pdf.numPages);

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let activeScale = pdfZoom;
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          if (cancelled) return;
          const effectiveRotation = ((page.rotate || 0) + pdfRotation) % 360;
          if (pageNum === 1) {
            const baseVp = page.getViewport({ scale: 1, rotation: effectiveRotation });
            pdfBaseSizeRef.current = { width: baseVp.width, height: baseVp.height };
            if (autoFitOnOpenRef.current && scrollEl) {
              autoFitOnOpenRef.current = false;
              const availW = Math.max(240, scrollEl.clientWidth - 48);
              const fitted = Math.min(1.5, Math.max(0.2, Number((availW / baseVp.width).toFixed(2))));
              if (Math.abs(fitted - pdfZoom) > 0.02) {
                activeScale = fitted;
                setPdfZoom(fitted);
              }
            }
          }
          const viewport = page.getViewport({ scale: activeScale, rotation: effectiveRotation });
          // Cap backing canvas dimensions for mobile browser GPU memory limits
          const maxDim = 4096;
          const safeDpr = Math.min(
            dpr,
            maxDim / Math.max(1, viewport.width),
            maxDim / Math.max(1, viewport.height)
          );

          const wrapper = document.createElement('div');
          wrapper.className = 'mb-4 shadow-2xl rounded-sm overflow-hidden bg-white border border-slate-700/60';
          wrapper.setAttribute('data-page-num', String(pageNum));

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * safeDpr);
          canvas.height = Math.floor(viewport.height * safeDpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.style.display = 'block';

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
            await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
          }
          if (cancelled) return;
          wrapper.appendChild(canvas);
          container.appendChild(wrapper);
          pdfPageElementsRef.current[pageNum] = wrapper;
        }
        isRenderingPdfRef.current = false;
        if (!cancelled && scrollEl && savedRatioY > 0) {
          scrollEl.scrollTop = Math.round(savedRatioY * scrollEl.scrollHeight);
          if (scrollEl.scrollWidth > scrollEl.clientWidth) {
            scrollEl.scrollLeft = Math.max(
              0,
              Math.round(savedRatioX * scrollEl.scrollWidth - scrollEl.clientWidth / 2)
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.warn('PDF.js canvas render failed, falling back to iframe:', err);
          setPdfRenderError(true);
        }
      } finally {
        if (!cancelled) {
          isRenderingPdfRef.current = false;
          setIsRenderingPdf(false);
        }
      }
    };

    renderPdf();
    return () => {
      cancelled = true;
      isRenderingPdfRef.current = false;
      try {
        activeLoadingTask?.destroy?.();
      } catch (e) {}
      try {
        activePdfDoc?.destroy?.();
      } catch (e) {}
    };
  }, [previewState, pdfZoom, pdfRotation]);

  const jumpToPdfPage = (targetPage: number) => {
    const clamped = Math.max(1, Math.min(pdfPageCount || 1, targetPage));
    setCurrentPdfPage(clamped);
    setPageInput(String(clamped));
    const el = pdfPageElementsRef.current[clamped];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePdfScroll = () => {
    const container = pdfScrollContainerRef.current;
    if (!container || pdfPageElementsRef.current.length === 0 || isRenderingPdfRef.current) return;
    if (container.scrollHeight > 0) {
      lastScrollRatioRef.current = {
        y: container.scrollTop / container.scrollHeight,
        x:
          container.scrollWidth > container.clientWidth
            ? (container.scrollLeft + container.clientWidth / 2) / container.scrollWidth
            : 0.5
      };
    }
    const containerTop = container.getBoundingClientRect().top;
    let bestPage = 1;
    let bestDist = Infinity;
    for (let i = 1; i < pdfPageElementsRef.current.length; i++) {
      const el = pdfPageElementsRef.current[i];
      if (!el) continue;
      const dist = Math.abs(el.getBoundingClientRect().top - containerTop - 20);
      if (dist < bestDist) {
        bestDist = dist;
        bestPage = i;
      }
    }
    if (bestPage !== currentPdfPage) {
      setCurrentPdfPage(bestPage);
      setPageInput(String(bestPage));
    }
  };

  const applyFitZoom = (mode: 'width' | 'page') => {
    const container = pdfScrollContainerRef.current;
    const base = pdfBaseSizeRef.current;
    if (!container || !base) return;
    const availW = Math.max(200, container.clientWidth - 48);
    const availH = Math.max(200, container.clientHeight - 40);
    const scaleW = availW / base.width;
    const scale = mode === 'width' ? scaleW : Math.min(scaleW, availH / base.height);
    setPdfZoom(Math.min(3.0, Math.max(0.3, Number(scale.toFixed(2)))));
  };

  const handlePrintPdf = () => {
    if (!previewState?.blobUrl) return;
    const printWin = window.open(previewState.blobUrl, '_blank');
    if (printWin) {
      printWin.addEventListener('load', () => {
        try {
          printWin.print();
        } catch (e) {}
      });
    } else {
      handleDownload(previewState.doc);
    }
  };

  const counts = useMemo(() => {
    return {
      All: projectDocuments.length,
      Report: projectDocuments.filter(d => d.category === 'Report').length,
      Manual: projectDocuments.filter(d => d.category === 'Manual').length,
      Design: projectDocuments.filter(d => d.category === 'Design').length
    };
  }, [projectDocuments]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projectDocuments.filter(doc => {
      if (selectedCategory !== 'All' && doc.category !== selectedCategory) return false;
      if (q) {
        const hay = `${doc.title} ${doc.fileName} ${doc.category} ${doc.description || ''} ${doc.uploadedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projectDocuments, selectedCategory, searchQuery]);

  const handleFilePick = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    if (!title.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      setTitle(baseName);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Please select a file to upload.', 'warning');
      return;
    }
    setIsUploading(true);
    const ok = await uploadProjectDocument({
      file: selectedFile,
      title: title.trim() || selectedFile.name,
      category,
      description
    });
    setIsUploading(false);
    if (ok) {
      setSelectedFile(null);
      setTitle('');
      setDescription('');
      setIsUploadOpen(false);
    }
  };

  const handleDownload = async (doc: ProjectDocument) => {
    setBusyDocId(doc.id);
    const dataUrl = await getProjectDocumentDataUrl(doc);
    setBusyDocId(null);
    if (!dataUrl) {
      showToast('Unable to retrieve file data.', 'error');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded "${doc.fileName}"`, 'success');
  };

  const dataUrlToBytesAndBlobUrl = async (
    dataUrl: string,
    fallbackType: string
  ): Promise<{ bytes: Uint8Array | null; blobUrl: string }> => {
    try {
      const parts = dataUrl.split(',');
      if (parts.length >= 2 && parts[0].includes('base64')) {
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : fallbackType || 'application/pdf';
        const cleanB64 = parts[1].replace(/\s+/g, '');
        const bstr = atob(cleanB64);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        return { bytes: u8arr, blobUrl: URL.createObjectURL(blob) };
      }
      const res = await fetch(dataUrl);
      const buf = await res.arrayBuffer();
      const u8arr = new Uint8Array(buf);
      const blob = new Blob([u8arr], { type: fallbackType || 'application/pdf' });
      return { bytes: u8arr, blobUrl: URL.createObjectURL(blob) };
    } catch (e) {
      console.warn('dataUrlToBytesAndBlobUrl fallback:', e);
      return { bytes: null, blobUrl: dataUrl };
    }
  };

  const closePreview = () => {
    if (previewState?.blobUrl && previewState.blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewState.blobUrl);
    }
    setPreviewState(null);
    setIsMaximized(false);
    setPdfPageCount(0);
    setPdfRenderError(false);
  };

  const handlePreview = async (doc: ProjectDocument) => {
    setBusyDocId(doc.id);
    const dataUrl = await getProjectDocumentDataUrl(doc);
    setBusyDocId(null);
    if (!dataUrl) {
      showToast('Unable to load preview.', 'error');
      return;
    }
    if (previewState?.blobUrl && previewState.blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewState.blobUrl);
    }
    const ext = getFileExtension(doc.fileName);
    const isImage = ['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'SVG'].includes(ext);
    const { bytes, blobUrl } = await dataUrlToBytesAndBlobUrl(dataUrl, isImage ? doc.fileType : 'application/pdf');
    setIsMaximized(false);
    setPdfZoom(1.0);
    setPdfRotation(0);
    setCurrentPdfPage(1);
    setPageInput('1');
    setPdfPageCount(0);
    autoFitOnOpenRef.current = true;
    lastScrollRatioRef.current = { y: 0, x: 0.5 };
    setPdfRenderError(false);
    setPreviewState({ doc, blobUrl, bytes, isImage });
  };

  const handleRemove = async (doc: ProjectDocument) => {
    if (!isAdmin) {
      showToast('Admin Only: Only Administrator can remove files.', 'warning');
      return;
    }
    const confirmed = window.confirm(`Remove "${doc.title}" (${doc.fileName}) permanently?`);
    if (!confirmed) return;
    await deleteProjectDocument(doc.id);
  };

  const handleExportPdf = () => {
    exportTableReportPdf({
      title: 'Report, Manual and Design Document Index',
      subtitle: `Category: ${selectedCategory} (${filteredDocs.length} files)`,
      projectTitle: settings.projectTitle,
      generatedBy: currentUser?.name,
      filename: `Report_Manual_Design_Index_${new Date().toISOString().slice(0, 10)}.pdf`,
      orientation: 'landscape',
      summary: [
        { label: 'Total Files', value: String(counts.All) },
        { label: 'Reports', value: String(counts.Report) },
        { label: 'Manuals', value: String(counts.Manual) },
        { label: 'Designs', value: String(counts.Design) }
      ],
      headers: ['Category', 'Title', 'File Name', 'Type', 'Size', 'Uploaded By', 'Date', 'Notes'],
      rows: filteredDocs.map(d => [
        d.category,
        d.title,
        d.fileName,
        getFileExtension(d.fileName),
        formatFileSize(d.fileSize),
        d.uploadedBy,
        new Date(d.uploadedAt).toLocaleDateString(),
        d.description || '-'
      ])
    });
    showToast(`Exported Document Index PDF (${filteredDocs.length} files)`, 'success');
  };

  const getCategoryBadge = (cat: DocumentCategory) => {
    switch (cat) {
      case 'Report':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <FileText className="w-3 h-3" /> Report
          </span>
        );
      case 'Manual':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
            <BookOpen className="w-3 h-3" /> Manual
          </span>
        );
      case 'Design':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Compass className="w-3 h-3" /> Design
          </span>
        );
    }
  };

  const isPreviewable = (doc: ProjectDocument) => {
    const ext = getFileExtension(doc.fileName);
    return ext === 'PDF' || ['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'SVG'].includes(ext);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="glass-card p-5 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/40 shrink-0">
            <FolderOpen className="w-6 h-6 stroke-slate-950" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
              Report, Manual and Design
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Project engineering reports, O&amp;M manuals, and design drawings • Staff can upload &amp; download (Admin-only remove)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isStaff && (
            <button
              onClick={() => setIsUploadOpen(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md shadow-amber-500/20 active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Upload File</span>
            </button>
          )}
          {isStaff && (
            <button
              onClick={handleExportPdf}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 border border-rose-500/50 text-white font-semibold rounded-xl text-xs transition-all shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Upload Form Panel (Staff Only) */}
      {isStaff && isUploadOpen && (
        <form
          onSubmit={handleUploadSubmit}
          className="glass-card p-5 rounded-2xl border border-amber-500/40 bg-amber-500/5 space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <div className="font-black text-amber-300 text-sm flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>Upload Report, Manual or Design File (PDF &amp; All File Types)</span>
            </div>
            <button
              type="button"
              onClick={() => setIsUploadOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
              >
                <option value="Report">Report</option>
                <option value="Manual">Manual</option>
                <option value="Design">Design</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Commissioning Test Report / SLD Drawing"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Notes / Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Revision, engine no, or remarks..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePick(e.dataTransfer.files?.[0] || null);
            }}
            className="border-2 border-dashed border-slate-700 hover:border-amber-400/70 rounded-xl p-5 text-center cursor-pointer bg-slate-950/60 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="*/*"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
            />
            {selectedFile ? (
              <div className="flex items-center justify-center gap-2 text-emerald-300 font-bold">
                <FileIcon className="w-4 h-4" />
                <span>{selectedFile.name}</span>
                <span className="text-slate-400 font-mono">({formatFileSize(selectedFile.size)})</span>
              </div>
            ) : (
              <div className="text-slate-400">
                Click or drag &amp; drop any file here (PDF, Excel, Word, DWG, ZIP, Images — up to 15 MB)
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsUploadOpen(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploading ? 'Uploading...' : 'Save & Upload'}</span>
            </button>
          </div>
        </form>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="glass-card p-4 rounded-2xl border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Files</div>
          <div className="text-2xl font-black text-white font-mono mt-1">{counts.All}</div>
          <div className="text-[10.5px] text-slate-400 mt-0.5">All uploaded documents</div>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-emerald-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Reports</div>
          <div className="text-2xl font-black text-emerald-300 font-mono mt-1">{counts.Report}</div>
          <div className="text-[10.5px] text-slate-400 mt-0.5">Test &amp; progress reports</div>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-sky-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">Manuals</div>
          <div className="text-2xl font-black text-sky-300 font-mono mt-1">{counts.Manual}</div>
          <div className="text-[10.5px] text-slate-400 mt-0.5">O&amp;M &amp; equipment manuals</div>
        </div>
        <div className="glass-card p-4 rounded-2xl border border-purple-500/20">
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Designs</div>
          <div className="text-2xl font-black text-purple-300 font-mono mt-1">{counts.Design}</div>
          <div className="text-[10.5px] text-slate-400 mt-0.5">Drawings &amp; schematics</div>
        </div>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                selectedCategory === cat.key
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  selectedCategory === cat.key ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-950 text-slate-400'
                }`}
              >
                {counts[cat.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, file name, uploader..."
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
      </div>

      {/* Mobile Document Cards (visible on < md screens) */}
      <div className="md:hidden space-y-2.5">
        {filteredDocs.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-xs text-slate-400">
            {projectDocuments.length === 0
              ? 'No files uploaded yet. Logged-in staff can upload PDF, manuals, reports, or design files above.'
              : 'No documents matched your search or category filter.'}
          </div>
        ) : (
          filteredDocs.map(doc => (
            <div key={doc.id} className="glass-card rounded-2xl p-3.5 border border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                {getCategoryBadge(doc.category)}
                <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono font-bold text-[10px] border border-slate-700">
                  {getFileExtension(doc.fileName)} • {formatFileSize(doc.fileSize)}
                </span>
              </div>
              <div>
                <div className="font-bold text-white text-sm">{doc.title}</div>
                <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{doc.fileName}</div>
                {doc.description && <div className="text-[11px] text-slate-300 mt-1">{doc.description}</div>}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                <span>{doc.uploadedBy}</span>
                <span className="font-mono">{new Date(doc.uploadedAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {isPreviewable(doc) && (
                  <button
                    onClick={() => handlePreview(doc)}
                    disabled={busyDocId === doc.id}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-bold border border-sky-500/30"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View PDF</span>
                  </button>
                )}
                {isStaff && (
                  <button
                    onClick={() => handleDownload(doc)}
                    disabled={busyDocId === doc.id}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold border border-emerald-500/30"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{busyDocId === doc.id ? '...' : 'Download'}</span>
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => handleRemove(doc)}
                    className="p-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30"
                    title="Remove file (Admin Only)"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Document List Table (Desktop md+) */}
      <div className="hidden md:block glass-card rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3 font-bold w-28">Category</th>
                <th className="py-3 px-3 font-bold min-w-[220px]">Document Title</th>
                <th className="py-3 px-3 font-bold min-w-[180px]">File Name</th>
                <th className="py-3 px-3 font-bold w-20 text-center">Format</th>
                <th className="py-3 px-3 font-bold w-24">Size</th>
                <th className="py-3 px-3 font-bold w-36">Uploaded By</th>
                <th className="py-3 px-3 font-bold w-28">Date</th>
                <th className="py-3 px-3 font-bold text-right w-48">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {projectDocuments.length === 0
                      ? 'No files uploaded yet. Logged-in staff can upload PDF, manuals, reports, or design files above.'
                      : 'No documents matched your search or category filter.'}
                  </td>
                </tr>
              ) : (
                filteredDocs.map(doc => (
                  <tr key={doc.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-3">{getCategoryBadge(doc.category)}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{doc.title}</div>
                      {doc.description && (
                        <div className="text-[11px] text-slate-400 mt-0.5">{doc.description}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-300">{doc.fileName}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono font-bold text-[10px] border border-slate-700">
                        {getFileExtension(doc.fileName)}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">{formatFileSize(doc.fileSize)}</td>
                    <td className="py-3 px-3 font-semibold text-slate-200">{doc.uploadedBy}</td>
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPreviewable(doc) && (
                          <button
                            onClick={() => handlePreview(doc)}
                            disabled={busyDocId === doc.id}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold border border-slate-700 transition-all"
                            title="View in resizable window"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}
                        {isStaff && (
                          <button
                            onClick={() => handleDownload(doc)}
                            disabled={busyDocId === doc.id}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold border border-emerald-500/30 transition-all"
                            title="Download file"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{busyDocId === doc.id ? '...' : 'Download'}</span>
                          </button>
                        )}
                        {isAdmin ? (
                          <button
                            onClick={() => handleRemove(doc)}
                            className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold border border-rose-500/30 transition-all"
                            title="Remove file (Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : isStaff ? (
                          <span
                            className="p-1.5 text-slate-600"
                            title="Only Admin has remove permission"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Same-Tab Resizable PDF / Image Viewer Window (Full-screen on Mobile) */}
      {previewState && (
        <div
          className="pdf-viewer-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm sm:p-5"
          onClick={closePreview}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              isMobileScreen
                ? { width: '100vw', height: '100dvh' }
                : isMaximized
                ? { width: '96vw', height: '92vh' }
                : {
                    width: `${modalSize.width}px`,
                    height: `${modalSize.height}px`,
                    minWidth: '340px',
                    minHeight: '280px',
                    maxWidth: '96vw',
                    maxHeight: '94vh'
                  }
            }
            className="relative glass-card sm:rounded-2xl border-0 sm:border sm:border-slate-700/80 shadow-2xl flex flex-col bg-slate-950 overflow-hidden"
          >
            {/* Edge-Style Viewer Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#1e2433] shrink-0">
              <div className="flex items-center gap-2 min-w-0 max-w-[260px]">
                <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{previewState.doc.title}</div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">{previewState.doc.fileName}</div>
                </div>
              </div>

              {!previewState.isImage && !pdfRenderError && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  {/* Page Navigation (1 / N) */}
                  <div className="flex items-center gap-0.5 bg-slate-950/90 border border-slate-700/70 rounded-lg px-1.5 py-0.5 text-slate-200 font-mono">
                    <button
                      onClick={() => jumpToPdfPage(currentPdfPage - 1)}
                      disabled={currentPdfPage <= 1}
                      className="p-1 hover:text-amber-300 disabled:opacity-35"
                      title="Previous Page"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="text"
                      value={pageInput}
                      onChange={(e) => setPageInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const n = parseInt(pageInput, 10);
                          if (!isNaN(n)) jumpToPdfPage(n);
                        }
                      }}
                      onBlur={() => {
                        const n = parseInt(pageInput, 10);
                        if (!isNaN(n)) jumpToPdfPage(n);
                        else setPageInput(String(currentPdfPage));
                      }}
                      className="w-8 text-center bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-[11px] text-white focus:outline-none focus:border-amber-400"
                    />
                    <span className="px-1 text-slate-400">/ {pdfPageCount || 1}</span>
                    <button
                      onClick={() => jumpToPdfPage(currentPdfPage + 1)}
                      disabled={currentPdfPage >= pdfPageCount}
                      className="p-1 hover:text-amber-300 disabled:opacity-35"
                      title="Next Page"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="h-4 w-px bg-slate-700/70 hidden sm:inline-block" />

                  {/* Zoom Controls + Preset Dropdown */}
                  <div className="flex items-center gap-0.5 bg-slate-950/90 border border-slate-700/70 rounded-lg px-1 py-0.5 font-mono text-slate-200">
                    <button
                      onClick={() => setPdfZoom(z => Math.max(0.2, Number((z - 0.15).toFixed(2))))}
                      className="p-1 hover:text-amber-300"
                      title="Zoom Out (Ctrl + Scroll)"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <select
                      value=""
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === 'fit-width') applyFitZoom('width');
                        else if (v === 'fit-page') applyFitZoom('page');
                        else if (v) setPdfZoom(Number(v));
                      }}
                      className="bg-transparent text-[11px] font-mono text-slate-100 px-1 py-0.5 focus:outline-none cursor-pointer"
                      title="Zoom level"
                    >
                      <option value="" disabled>
                        {Math.round(pdfZoom * 100)}%
                      </option>
                      <option value="fit-width">Fit to width</option>
                      <option value="fit-page">Fit to page</option>
                      <option value="0.5">50%</option>
                      <option value="0.75">75%</option>
                      <option value="1">100%</option>
                      <option value="1.25">125%</option>
                      <option value="1.5">150%</option>
                      <option value="2">200%</option>
                    </select>
                    <button
                      onClick={() => setPdfZoom(z => Math.min(3.0, Number((z + 0.15).toFixed(2))))}
                      className="p-1 hover:text-amber-300"
                      title="Zoom In (Ctrl + Scroll)"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => applyFitZoom('width')}
                    className="p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 text-slate-200 border border-slate-700/70"
                    title="Fit to width"
                  >
                    <MoveHorizontal className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setPdfRotation(r => (r + 90) % 360)}
                    className="p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 text-slate-200 border border-slate-700/70"
                    title="Rotate clockwise"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setIsPanMode(v => !v)}
                    className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border font-bold transition-all ${
                      isPanMode
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                        : 'bg-slate-950/90 text-slate-300 border-slate-700/70 hover:bg-slate-800'
                    }`}
                    title="Pan / Drag to move PDF"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Pan</span>
                  </button>
                </div>
              )}

              <div className="flex items-center gap-1 shrink-0">
                {isStaff && (
                  <>
                    <button
                      onClick={handlePrintPdf}
                      className="p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 text-slate-200 border border-slate-700/70"
                      title="Print"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDownload(previewState.doc)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-bold border border-emerald-500/30"
                      title="Save / Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Save</span>
                    </button>
                  </>
                )}
                <button
                  onClick={() => setIsMaximized(v => !v)}
                  className="hidden sm:inline-flex p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  title={isMaximized ? 'Restore window size' : 'Maximize window'}
                >
                  {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={closePreview}
                  className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/30"
                  title="Close viewer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Viewer Content */}
            <div
              ref={pdfScrollContainerRef}
              onPointerDown={startPanDrag}
              onScroll={handlePdfScroll}
              className={`flex-1 min-h-0 bg-[#2b3140] overflow-auto p-4 ${
                isPanMode
                  ? isPanning
                    ? 'cursor-grabbing select-none'
                    : 'cursor-grab select-none'
                  : ''
              }`}
            >
              {previewState.isImage ? (
                <div className="w-full h-full flex items-center justify-center">
                  <img
                    src={previewState.blobUrl}
                    alt={previewState.doc.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : pdfRenderError ? (
                <iframe
                  src={previewState.blobUrl}
                  title={previewState.doc.title}
                  className="w-full h-full border-0 min-h-[400px]"
                />
              ) : (
                <>
                  {isRenderingPdf && (
                    <div className="text-xs text-amber-300 font-semibold py-4 text-center">Rendering PDF pages...</div>
                  )}
                  <div ref={pdfCanvasContainerRef} className="w-max min-w-full flex flex-col items-center mx-auto" />
                </>
              )}
            </div>

            {/* Drag-to-resize grip in bottom-right corner (desktop only) */}
            {!isMaximized && !isMobileScreen && (
              <div
                onPointerDown={startResizeDrag}
                title="Drag to resize window"
                className="absolute bottom-1 right-1 w-5 h-5 cursor-nwse-resize flex items-end justify-end p-1 text-slate-400 hover:text-amber-400 select-none z-10"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M11 1L1 11M11 5L5 11M11 9L9 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
