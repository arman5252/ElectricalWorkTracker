import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfSummaryItem {
  label: string;
  value: string;
}

export interface PdfReportOptions {
  title: string;
  subtitle?: string;
  projectTitle?: string;
  generatedBy?: string;
  filename: string;
  orientation?: 'landscape' | 'portrait';
  summary?: PdfSummaryItem[];
  headers: string[];
  rows: (string | number)[][];
  columnStyles?: Record<number, { cellWidth?: number | 'auto' | 'wrap'; halign?: 'left' | 'center' | 'right' }>;
}

export function exportTableReportPdf(opts: PdfReportOptions): void {
  const orientation = opts.orientation || 'landscape';
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 24, 'F');

  // Accent bar
  doc.setFillColor(245, 158, 11); // amber-500
  doc.rect(0, 24, pageWidth, 1.2, 'F');

  doc.setTextColor(245, 158, 11);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    (opts.projectTitle || '27MW NATURAL GAS BASED POWER PLANT, MAGNUM STEEL LTD., BANGLADESH').toUpperCase(),
    margin,
    8
  );

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(opts.title, margin, 15.5);

  if (opts.subtitle) {
    doc.setTextColor(203, 213, 225);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(opts.subtitle, margin, 21);
  }

  // Right-side metadata
  const nowStr = new Date().toLocaleString();
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${nowStr}`, pageWidth - margin, 13, { align: 'right' });
  if (opts.generatedBy) {
    doc.text(`Exported By: ${opts.generatedBy}`, pageWidth - margin, 18.5, { align: 'right' });
  }

  let startY = 29;

  // Optional Summary KPI strip
  if (opts.summary && opts.summary.length > 0) {
    const count = opts.summary.length;
    const gap = 3;
    const boxWidth = (pageWidth - margin * 2 - gap * (count - 1)) / count;
    const boxHeight = 13;

    opts.summary.forEach((item, idx) => {
      const x = margin + idx * (boxWidth + gap);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(x, startY, boxWidth, boxHeight, 1.5, 1.5, 'FD');

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(6.8);
      doc.setFont('helvetica', 'bold');
      doc.text(item.label.toUpperCase(), x + 2.5, startY + 4.5);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'bold');
      doc.text(String(item.value), x + 2.5, startY + 10.2);
    });

    startY += boxHeight + 4;
  }

  autoTable(doc, {
    startY,
    head: [opts.headers],
    body: opts.rows,
    margin: { left: margin, right: margin, bottom: 14 },
    theme: 'grid',
    styles: {
      fontSize: 7.2,
      cellPadding: 1.8,
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [248, 250, 252],
      fontStyle: 'bold',
      fontSize: 7.4,
      halign: 'left'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: opts.columnStyles,
    didDrawPage: () => {
      const pageCount = doc.getNumberOfPages();
      const pageCurrent = doc.getCurrentPageInfo().pageNumber;
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Electrical Work Tracker • ${opts.title}`,
        margin,
        pageHeight - 6
      );
      doc.text(
        `Page ${pageCurrent} of ${pageCount}`,
        pageWidth - margin,
        pageHeight - 6,
        { align: 'right' }
      );
    }
  });

  doc.save(opts.filename.endsWith('.pdf') ? opts.filename : `${opts.filename}.pdf`);
}
