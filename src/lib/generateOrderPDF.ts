import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order } from '@/types';
import { format } from 'date-fns';

// Company Details
const COMPANY = {
  name: 'APEX TAPES PVT LTD.',
  tagline: 'MANUFACTURERS & IMPORTERS',
  director: 'A. SHARMA',
  designation: 'Managing Director',
  phone: ['90000 00001', '90000 00002'],
  landline: '011-0000000',
  email: 'orders@apextapes.example',
  corpOffice: 'Unit 4, Industrial Estate, New Delhi',
  works: 'Plot 18, Industrial Area, Haryana',
  products: [
    'Bopp Tape', 'Stretch Film', 'Masking Tape', 'Air Bubble Rolls',
    'Silicone Sealants', 'Poly Oly Shrink Film', 'Expanded Polyethylene Sheet',
    'All Kinds of Self Adhesive Tapes'
  ]
};

export function generateOrderPDF(order: Order): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  // Colors
  const primaryDark: [number, number, number] = [33, 37, 41];
  const primaryRed: [number, number, number] = [185, 28, 28];
  const textGray: [number, number, number] = [75, 85, 99];
  const lightGray: [number, number, number] = [156, 163, 175];
  const borderGray: [number, number, number] = [229, 231, 235];
  const white: [number, number, number] = [255, 255, 255];

  // ========== HEADER ==========
  // Header background
  doc.setFillColor(...primaryDark);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Company name
  doc.setTextColor(...white);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('APEX', margin, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('TAPES PVT. LTD.', margin, 26);

  // Tagline
  doc.setFillColor(...primaryRed);
  doc.roundedRect(margin, 30, 70, 6, 1, 1, 'F');
  doc.setFontSize(7);
  doc.setTextColor(...white);
  doc.text('MANUFACTURERS & IMPORTERS', margin + 3, 34.5);

  // Contact info (right side)
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(8);
  const rightX = pageWidth - margin;

  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY.director, rightX, 14, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(COMPANY.designation, rightX, 19, { align: 'right' });

  doc.setFontSize(8);
  doc.text(`${COMPANY.phone[0]} | ${COMPANY.phone[1]}`, rightX, 27, { align: 'right' });
  doc.text(COMPANY.email, rightX, 33, { align: 'right' });
  doc.text(COMPANY.landline, rightX, 39, { align: 'right' });

  // ========== ORDER HEADER ==========
  let yPos = 55;

  // Order title with red accent
  doc.setFillColor(...primaryRed);
  doc.rect(margin, yPos, 4, 14, 'F');

  doc.setTextColor(...primaryDark);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDER', margin + 8, yPos + 6);

  doc.setFontSize(18);
  doc.text(order.orderNumber, margin + 8, yPos + 13);

  // Order date (right side)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textGray);
  doc.text('Order Date', rightX, yPos + 5, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryDark);
  doc.text(format(new Date(order.orderDate), 'dd MMMM yyyy'), rightX, yPos + 12, { align: 'right' });

  // ========== CLIENT & SALES INFO ==========
  yPos = 78;

  // Client box
  const boxWidth = (pageWidth - margin * 2 - 8) / 2;

  doc.setDrawColor(...borderGray);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, yPos, boxWidth, 28, 2, 2, 'S');

  doc.setFontSize(7);
  doc.setTextColor(...lightGray);
  doc.setFont('helvetica', 'bold');
  doc.text('BILL TO', margin + 6, yPos + 7);

  doc.setFontSize(11);
  doc.setTextColor(...primaryDark);
  doc.setFont('helvetica', 'bold');
  doc.text(order.clientName, margin + 6, yPos + 15);

  if (order.clientCode) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...textGray);
    doc.text(`Code: ${order.clientCode}`, margin + 6, yPos + 22);
  }

  // Sales person box
  const box2X = margin + boxWidth + 8;
  doc.roundedRect(box2X, yPos, boxWidth, 28, 2, 2, 'S');

  doc.setFontSize(7);
  doc.setTextColor(...lightGray);
  doc.setFont('helvetica', 'bold');
  doc.text('SALES PERSON', box2X + 6, yPos + 7);

  doc.setFontSize(11);
  doc.setTextColor(...primaryDark);
  doc.setFont('helvetica', 'bold');
  doc.text(order.salesPersonName, box2X + 6, yPos + 15);

  // ========== ITEMS TABLE ==========
  yPos = 115;

  // Prepare table data
  const tableData = order.items?.map((item, index) => [
    (index + 1).toString(),
    item.customItemName || item.itemName,
    item.productCode || '-',
    item.size || '-',
    item.quantity.toString(),
    item.rate ? `Rs. ${item.rate.toLocaleString('en-IN')}` : '-',
    item.rate ? `Rs. ${(item.quantity * item.rate).toLocaleString('en-IN')}` : '-',
    item.remark || '-'
  ]) || [];

  // Calculate total
  const totalAmount = order.items?.reduce((sum, item) => {
    return sum + (item.rate ? item.quantity * item.rate : 0);
  }, 0) || 0;

  autoTable(doc, {
    startY: yPos,
    head: [['#', 'Description', 'Code', 'Size', 'Qty', 'Rate', 'Amount', 'Remark']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: [249, 250, 251],
      textColor: [75, 85, 99],
      fontStyle: 'bold',
      fontSize: 8,
      cellPadding: 5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [33, 37, 41],
      cellPadding: 4,
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 45 },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 22, halign: 'center' },
      4: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
      5: { cellWidth: 22, halign: 'right' },
      6: { cellWidth: 26, halign: 'right', fontStyle: 'bold' },
      7: { cellWidth: 25 },
    },
    margin: { left: margin, right: margin },
    didDrawPage: () => {
      // Draw table borders
      doc.setDrawColor(...borderGray);
      doc.setLineWidth(0.3);
    },
    willDrawCell: (data) => {
      // Add bottom border to each row
      if (data.section === 'body') {
        doc.setDrawColor(...borderGray);
        doc.setLineWidth(0.2);
        doc.line(
          data.cell.x,
          data.cell.y + data.cell.height,
          data.cell.x + data.cell.width,
          data.cell.y + data.cell.height
        );
      }
    }
  });

  // Get final Y position after table
  let finalY = (doc as any).lastAutoTable.finalY || yPos + 50;

  // ========== TOTAL ==========
  if (totalAmount > 0) {
    finalY += 8;

    // Total line
    doc.setDrawColor(...borderGray);
    doc.setLineWidth(0.5);
    doc.line(pageWidth - margin - 70, finalY, pageWidth - margin, finalY);

    finalY += 8;
    doc.setFontSize(9);
    doc.setTextColor(...textGray);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal', pageWidth - margin - 65, finalY);

    doc.setTextColor(...primaryDark);
    doc.setFont('helvetica', 'bold');
    doc.text(`Rs. ${totalAmount.toLocaleString('en-IN')}`, pageWidth - margin, finalY, { align: 'right' });

    finalY += 10;

    // Grand total box
    doc.setFillColor(...primaryDark);
    doc.roundedRect(pageWidth - margin - 70, finalY - 5, 70, 16, 2, 2, 'F');

    doc.setTextColor(...white);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('TOTAL', pageWidth - margin - 62, finalY + 5);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Rs. ${totalAmount.toLocaleString('en-IN')}`, pageWidth - margin - 5, finalY + 5, { align: 'right' });

    finalY += 18;
  }

  // ========== NOTES ==========
  if (order.notes) {
    finalY += 8;

    doc.setDrawColor(...borderGray);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, finalY, pageWidth - margin * 2, 22, 2, 2, 'S');

    doc.setFontSize(7);
    doc.setTextColor(...lightGray);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTES', margin + 6, finalY + 7);

    doc.setFontSize(9);
    doc.setTextColor(...textGray);
    doc.setFont('helvetica', 'normal');
    doc.text(order.notes, margin + 6, finalY + 15, { maxWidth: pageWidth - margin * 2 - 12 });
  }

  // ========== FOOTER ==========
  // Addresses
  doc.setFillColor(249, 250, 251);
  doc.rect(0, pageHeight - 35, pageWidth, 35, 'F');

  doc.setFontSize(6);
  doc.setTextColor(...lightGray);
  doc.setFont('helvetica', 'bold');
  doc.text('CORPORATE OFFICE', margin, pageHeight - 27);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY.corpOffice, margin, pageHeight - 22);

  doc.setFont('helvetica', 'bold');
  doc.text('WORKS', pageWidth / 2, pageHeight - 27);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY.works, pageWidth / 2, pageHeight - 22, { maxWidth: pageWidth / 2 - margin });

  // Bottom line
  doc.setFillColor(...primaryRed);
  doc.rect(0, pageHeight - 12, pageWidth, 1, 'F');

  // Footer text
  doc.setFontSize(7);
  doc.setTextColor(...lightGray);
  doc.text('This is a computer generated document', pageWidth / 2, pageHeight - 6, { align: 'center' });

  // Save the PDF
  doc.save(`${order.orderNumber}.pdf`);
}
