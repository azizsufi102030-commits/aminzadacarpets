/**
 * AMINZADA CARPETS — Inquiry CSV Export Utility
 *
 * Escapes CSV values safely and guards against spreadsheet formula injection.
 */

import { InquiryRecord } from '../types';

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  // Neutralize formula injection in Excel / Google Sheets
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeInquiriesToCsv(inquiries: InquiryRecord[]): string {
  const headers = [
    'ID',
    'Date',
    'Type',
    'Status',
    'Full Name',
    'Email',
    'Phone / WhatsApp',
    'Product Name',
    'SKU',
    'Collection',
    'Selected Size',
    'Quantity',
    'Customer Message',
    'Admin Notes',
    'Updated At',
  ];

  const rows = inquiries.map((inq) => [
    inq.id,
    inq.createdAt,
    inq.type,
    inq.status,
    inq.fullName,
    inq.email,
    inq.phoneOrWhatsApp || '',
    inq.productName || '',
    inq.sku || '',
    inq.collectionName || '',
    inq.selectedSize || '',
    inq.quantity || '',
    inq.message || '',
    inq.adminNotes || '',
    inq.updatedAt || '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadInquiriesCsv(inquiries: InquiryRecord[], filename?: string): void {
  if (typeof window === 'undefined') return;
  const csv = serializeInquiriesToCsv(inquiries);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', filename || `aminzada-inquiries-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
