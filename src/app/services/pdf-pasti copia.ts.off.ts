// pdf-pasti.service.ts
import { Injectable } from '@angular/core';
import { Filesystem, Directory } from '@capacitor/filesystem';

// pdfmake (bundle-friendly)
//  import * as pdfMake from 'pdfmake/build/pdfmake';
//  import * as pdfFonts from 'pdfmake/build/vfs_fonts';

import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { VariabiliService } from './variabili';

 
//(pdfMake as any).vfs = (pdfFonts as any).pdfMake.vfs;
(pdfMake as any).addVirtualFileSystem(pdfFonts as any);


// import pdfMakeImport from 'pdfmake/build/pdfmake';
// import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// const pdfMake: any = pdfMakeImport;
// pdfMake.vfs = (pdfFonts as any).pdfMake.vfs;

type Pietanza = { nome: string; nota?: string };
type Giorno = {
  data: string; // "yyyy-mm-dd"
  colazione: Pietanza[];
  pranzo: Pietanza[];
  cena: Pietanza[];
  nota?: string;
};

@Injectable({ providedIn: 'root' })
export class PdfPastiService {

 
  constructor(private variabili: VariabiliService){}

  /** Filtra per data inclusiva. Se start > end, li scambia. */
  // private filterByDateRange(data: Giorno[], startISO: string, endISO: string): Giorno[] {
  //   let start = this.variabili.dateFromISO(startISO);
  //   let end   = this.variabili.dateFromISO(endISO);
  //   if (start > end) [start, end] = [end, start];
  //   return (data ?? []).filter(g => {
  //     const d = this.variabili.dateFromISO(g.data);
  //     return d >= start && d <= end;
  //   })  //.sort((a, b) => +this.dateFromISO(b.data) - +this.dateFromISO(a.data)); // es: dal più recente
  // }

  /** Unisce nome+nota per ogni pasto, restituisce stringa leggibile. */
  private mealToString(voci: Pietanza[] = []): string {
    if (!voci || !voci.length) return '';
    const parts = voci.map(v => {
      const n = (v?.nota ?? '').trim();
      return n ? `• ${v.nome} (${n})` : '• ' + v.nome;
    });
    //return parts.join(' • ');
    return parts.join('\n');
  }

  /** Spezza in chunk di N elementi. */
  private chunk<T>(arr: T[], size: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  }

  setDataDritta(data:string){
    let d=data.split('-')
    return d[2] + '-' + d[1] + '-' + d[0] 
  }

  giornoDaData(data: string){
    let d=new Date(data)
    let giorni=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato']
    let giorno=d.getDay()

    return giorni[giorno]
  }

  /** Crea il docDefinition pdfmake con impaginazione per N righe/pagina. */
  private buildDocDefinition(rows: Giorno[], rowsPerPage = 7, rangeLabel = ''): any {
    const pages = this.chunk(rows, rowsPerPage);
    const content: any[] = [];

    pages.forEach((page, idx) => {
      const body = [
        [
          { text: 'Data', style: 'th' },
          { text: 'Colazione', style: 'th' },
          { text: 'Pranzo', style: 'th' },
          { text: 'Cena', style: 'th' },
          { text: 'Note', style: 'th' },
        ],
        ...page.map(g => ([
          { text: this.giornoDaData(g.data) + ' ' + this.setDataDritta(g.data), style: 'td' },
          { text: this.mealToString(g.colazione), style: 'td' },
          { text: this.mealToString(g.pranzo), style: 'td' },
          { text: this.mealToString(g.cena), style: 'td' },
          { text: (g.nota ?? ''), style: 'td' },
        ])),
      ];

      content.push({
        table: {
          headerRows: 1,
          widths: ['auto', '*', '*', '*', '*'],
          body,
        },
        layout: {
          paddingTop: () => 6,
          paddingBottom: () => 6,
          paddingLeft: () => 6,
          paddingRight: () => 6,
          hLineWidth: () => 0.5,
          vLineWidth: () => 0.5,
        }
      });

      if (idx < pages.length - 1) content.push({ text: '', pageBreak: 'after' });
    });

    return {
      pageMargins: [30, 40, 30, 40],
      header: (currentPage: number, pageCount: number) => ({
        margin: [30, 15, 30, 0],
        columns: [
          { text: 'Pasti settimanali', bold: true },
          { text: rangeLabel, alignment: 'right' },
        ],
      }),
      footer: (currentPage: number, pageCount: number) => ({
        margin: [30, 0, 30, 15],
        columns: [
          { text: rangeLabel, opacity: 0.6 },
          { text: `${currentPage} / ${pageCount}`, alignment: 'right', opacity: 0.6 },
        ]
      }),
      content,
      styles: {
        th: { bold: true, fillColor: '#eeeeee', margin: [0, 2, 0, 2] },
        td: { margin: [0, 2, 0, 2] },
      },
      defaultStyle: { fontSize: 10 },
    };
  }

  /**
   * Genera e salva il PDF.
   * @param data       elenco giorni (json)
   * @param startISO   'yyyy-mm-dd' inizio (incluso)
   * @param endISO     'yyyy-mm-dd' fine (incluso)
   * @param rowsPerPage righe per pagina (default 7)
   * @param fileName    nome file (default calcolato)
   * @returns path/uri del file salvato
   */
  async exportPastiToPdf(
    data: Giorno[],
    startISO: string,
    endISO: string,
    rowsPerPage = 7,
    fileName?: string,
  ): Promise<{ path: string }> {

    const filtered = this.variabili.filterByDateRange(data, startISO, endISO);
    let startISODritta=this.setDataDritta(startISO);
    let endISODritta=this.setDataDritta(endISO);
    const label = `dal ${startISODritta} al ${endISODritta}`;
    const docDefinition = this.buildDocDefinition(filtered, rowsPerPage, label);

    // pdfmake -> base64
    //const pdfMake = await loadPdfMake();
    const base64: string = await new Promise((resolve, reject) => {
      pdfMake.createPdf(docDefinition).getBase64((b64: string) => resolve(b64));
    });

    const safeName = fileName || `pasti_${startISO}_${endISO}.pdf`;

    // Salva in /Data (privato app)
    const res = await Filesystem.writeFile({
      path: `${safeName}`,
      directory: Directory.Data,
      data: base64
    });


      // ts-expect-error: alcune definizioni non includono 'base64', ma il runtime la supporta
      // encoding: 'base64',
      // recursive: true,

    return { path: res.uri ?? `Data/reports/${safeName}` };
  }
}
