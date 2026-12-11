import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import type { PriceListRow } from '@/lib/partnerPriceList';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';
import { SITE_NAME, absoluteUrl } from '@/lib/site';

const FONT_DIR = path.join(process.cwd(), 'assets', 'fonts');
let fonts: { regular: Buffer; bold: Buffer } | null = null;
const loadFonts = () =>
  (fonts ??= {
    regular: fs.readFileSync(path.join(FONT_DIR, 'Inter_400Regular.ttf')),
    bold: fs.readFileSync(path.join(FONT_DIR, 'Inter_600SemiBold.ttf')),
  });

const fmt = (n: number) => new Intl.NumberFormat('uk-UA').format(n).replace(/ | /g, ' ');

const INK = '#1d1d1f';
const MUTED = '#6e6e73';
const ACCENT = '#138a4a';
const LINE = '#e5e5ea';
const SALE = '#c62828';

/**
 * Прайс для дропшиперів у справжньому PDF (A4, текстова таблиця без фото —
 * легкий файл, який відкривається на телефоні й пересилається в месенджери).
 */
export function renderPriceListPdf(rows: PriceListRow[], opts: { categoryTitle?: string } = {}): Promise<Buffer> {
  const { regular, bold } = loadFonts();
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 40, bottom: 40, left: 36, right: 36 },
    info: { Title: `${SITE_NAME} — прайс для дропшиперів`, Author: SITE_NAME },
    bufferPages: false,
  });
  doc.registerFont('r', regular);
  doc.registerFont('b', bold);

  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const left = doc.page.margins.left;
  const right = doc.page.width - doc.page.margins.right;
  const bottom = doc.page.height - doc.page.margins.bottom;
  // колонки: назва | бренд | сайт | дроп
  const col = { title: left, brand: right - 210, site: right - 110, drop: right - 50 };
  const titleW = col.brand - col.title - 10;
  const ROW_H = 15;
  const FS = 8.5;

  const date = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long' }).format(new Date());

  // шапка першої сторінки
  doc.font('b').fontSize(20).fillColor(INK).text(SITE_NAME, left, doc.page.margins.top);
  doc
    .font('b')
    .fontSize(12)
    .fillColor(ACCENT)
    .text(`Прайс для дропшиперів${opts.categoryTitle ? ` · ${opts.categoryTitle}` : ''}`);
  // рядок із датою й кількістю: числа — жирним, щоб читались з першого погляду
  const meta: [string, boolean][] = [
    ['Актуально на ', false],
    [date, true],
    [' · позицій: ', false],
    [fmt(rows.length), true],
    [' · дроп-ціна = ціна сайту ', false],
    [`+${DROP_SERVICE_PERCENT}%`, true],
  ];
  doc.moveDown(0.2);
  meta.forEach(([t, b], i) => {
    doc
      .font(b ? 'b' : 'r')
      .fontSize(9.5)
      .fillColor(b ? INK : MUTED)
      .text(t, { continued: i < meta.length - 1 });
  });
  doc.font('r').fontSize(9).fillColor(ACCENT).text(absoluteUrl('/dropshipping'), { link: absoluteUrl('/dropshipping') });
  let y = doc.y + 12;

  const tableHead = () => {
    doc.font('b').fontSize(FS).fillColor(MUTED);
    doc.text('Назва', col.title, y, { lineBreak: false });
    doc.text('Бренд', col.brand, y, { lineBreak: false });
    doc.text('Сайт, ₴', col.site - 10, y, { width: 50, align: 'right', lineBreak: false });
    doc.text('Дроп, ₴', col.drop - 10, y, { width: 60, align: 'right', lineBreak: false });
    y += ROW_H - 2;
    doc.moveTo(left, y).lineTo(right, y).lineWidth(0.6).strokeColor(LINE).stroke();
    y += 4;
  };

  const newPage = () => {
    doc.addPage();
    y = doc.page.margins.top;
    tableHead();
  };

  const ensure = (h: number) => {
    if (y + h > bottom) newPage();
  };

  tableHead();

  let group = '';
  for (const r of rows) {
    const g = [r.category, r.subcategory].filter(Boolean).join(' · ') || 'Інше';
    if (g !== group) {
      group = g;
      ensure(ROW_H * 3);
      y += 6;
      doc.font('b').fontSize(10).fillColor(INK).text(g, left, y, { lineBreak: false });
      y += ROW_H + 1;
    }
    ensure(ROW_H);
    const ty = y + 1;
    doc.font('r').fontSize(FS).fillColor(INK);
    doc.fillColor(r.inStock ? INK : SALE).text(r.inStock ? r.title : `Немає · ${r.title}`, col.title, ty, {
      width: titleW,
      height: ROW_H - 2,
      ellipsis: true,
      link: r.url,
    });
    doc.fillColor(MUTED).text(r.brand.trim(), col.brand, ty, { width: 95, height: ROW_H - 2, ellipsis: true });
    doc.fillColor(MUTED).text(fmt(r.price), col.site - 10, ty, { width: 50, align: 'right', lineBreak: false });
    doc.font('b').fillColor(INK).text(fmt(r.dropPrice), col.drop - 10, ty, { width: 60, align: 'right', lineBreak: false });
    y += ROW_H;
    doc.moveTo(left, y - 1).lineTo(right, y - 1).lineWidth(0.3).strokeColor(LINE).stroke();
  }

  if (!rows.length) {
    doc.font('r').fontSize(11).fillColor(MUTED).text('У цій категорії зараз немає товарів.', left, y + 10);
  }

  doc.end();
  return done;
}
