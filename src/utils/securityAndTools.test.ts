import test from 'node:test';
import assert from 'node:assert/strict';
import { isAuthorizedAdminEmail } from './adminAuth';
import { escapeCsvCell, serializeInquiriesToCsv } from './csvExport';
import { buildWishlistWhatsAppUrl } from './whatsapp';
import { InquiryRecord } from '../types';

test('isAuthorizedAdminEmail enforces allowlist, case-insensitivity, and verified emails', () => {
  assert.equal(isAuthorizedAdminEmail('abdulazizsufi2002@gmail.com', true), true);
  assert.equal(isAuthorizedAdminEmail('Zabiullah.Aminyar22@gmail.com', true), true);
  assert.equal(isAuthorizedAdminEmail('  ABDULAZIZSUFI2002@GMAIL.COM  ', true), true);
  assert.equal(isAuthorizedAdminEmail('abdulazizsufi2002@gmail.com', false), false);
  assert.equal(isAuthorizedAdminEmail('abdulazizsufi2002@gmail.com', undefined), false);
  assert.equal(isAuthorizedAdminEmail('intruder@example.com', true), false);
  assert.equal(isAuthorizedAdminEmail(null, true), false);
  assert.equal(isAuthorizedAdminEmail('', true), false);
});

test('escapeCsvCell neutralizes spreadsheet formula injection and quotes delimiters', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(escapeCsvCell('+123456789'), "'+123456789");
  assert.equal(escapeCsvCell('@evil'), "'@evil");
  assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');
  assert.equal(escapeCsvCell('line1\nline2'), '"line1\nline2"');
  assert.equal(escapeCsvCell('plain value'), 'plain value');
  assert.equal(escapeCsvCell(null), '');
});

test('serializeInquiriesToCsv emits headers and escaped rows', () => {
  const sample: InquiryRecord[] = [
    {
      id: 'inq_1',
      type: 'quote',
      fullName: 'Tariq, Ahmad',
      email: 'tariq@example.com',
      phoneOrWhatsApp: '+93780000000',
      productName: 'Heritage Medallion Rug',
      sku: 'AC-HER-001',
      collectionName: 'Afghan Heritage',
      selectedSize: '8 x 10 ft',
      quantity: '1',
      message: '=cmd|calc',
      adminNotes: 'Quoted $1,200',
      status: 'quoted',
      createdAt: '2026-12-24T12:00:00.000Z',
      updatedAt: '2026-12-24T13:00:00.000Z',
    },
  ];

  const csv = serializeInquiriesToCsv(sample);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^ID,Date,Type,Status,Full Name,/);
  assert.match(lines[1], /"Tariq, Ahmad"/);
  assert.match(lines[1], /'\+93780000000/);
  assert.match(lines[1], /'=cmd\|calc/);
  assert.match(lines[1], /"Quoted \$1,200"/);
});

test('buildWishlistWhatsAppUrl formats a consolidated multi-rug inquiry', () => {
  const url = buildWishlistWhatsAppUrl(
    [
      {
        name: 'Heritage Medallion Rug',
        sku: 'AC-HER-001',
        collectionName: 'Afghan Heritage',
        selectedSize: '8 x 10 ft',
        slug: 'heritage-medallion-rug',
      },
      {
        name: 'Afghan Geometric Pattern Rug',
        sku: 'AC-GEO-002',
        collectionName: 'Geometric & Tribal',
        slug: 'afghan-geometric-pattern-rug',
      },
    ],
    'https://aminzadacarpets.com'
  );

  assert.match(url, /^https:\/\/wa\.me\/\d+\?text=/);
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /I have saved 2 carpets/);
  assert.match(decoded, /1\. Heritage Medallion Rug \(AC-HER-001\)/);
  assert.match(decoded, /Preferred Size: 8 x 10 ft/);
  assert.match(decoded, /https:\/\/aminzadacarpets\.com\/products\/heritage-medallion-rug/);
  assert.match(decoded, /2\. Afghan Geometric Pattern Rug \(AC-GEO-002\)/);
  assert.match(decoded, /Preferred Size: Size to be confirmed/);
});
