// pdf-pasti.service.ts
import { Injectable } from '@angular/core';
import { Directory, Filesystem } from '@capacitor/filesystem';

// pdfmake (bundle-friendly)
//  import * as pdfMake from 'pdfmake/build/pdfmake';
//  import * as pdfFonts from 'pdfmake/build/vfs_fonts';

//import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfMakeModule from 'pdfmake/build/pdfmake';
import 'pdfmake/build/vfs_fonts';
import { VariabiliService } from './variabili';

const pdfMake: any = (pdfMakeModule as any).default ?? pdfMakeModule;

//(pdfMake as any).vfs = (pdfFonts as any).pdfMake.vfs;
//(pdfMake as any).addVirtualFileSystem(pdfFonts as any);


// import pdfMakeImport from 'pdfmake/build/pdfmake';
// import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// const pdfMake: any = pdfMakeImport;
// pdfMake.vfs = (pdfFonts as any).pdfMake.vfs;

type Pietanza = { nome: string; nota?: string };
type Giorno = {
  data: string; // "yyyy-mm-dd"
  nota?: string;
  colazione?: Pietanza[];
  pranzo?: Pietanza[];
  cena?: Pietanza[];
  [key: string]: any;
};

@Injectable({ providedIn: 'root' })
export class PdfPastiService {
  lastGeneratedPdfSrc = '';


  constructor(private variabili: VariabiliService) { }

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
  private mealToString(voci: any = []): string {
    if (!Array.isArray(voci) || !voci.length) return '';
    const parts = voci
      .map(v => {
        if (typeof v === 'string') return `• ${v}`;
        if (!v || typeof v !== 'object') return '';

        const nome = (v.nome ?? '').toString().trim();
        if (!nome) return '';

        const n = (v.nota ?? '').toString().trim();
        return n ? `• ${nome} (${n})` : `• ${nome}`;
      })
      .filter(Boolean);

    if (!parts.length) return '';
    //return parts.join(' • ');
    return parts.join('\n');
  }

  /** Spezza in chunk di N elementi. */
  private chunk<T>(arr: T[], size: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  }

  /** Restituisce i nomi dei pasti configurati, con fallback predefinito. */
  private getPastoNomi(giorni: any[]): string[] {
    const pasti = new Set<string>();

    for (const giorno of giorni) {
      for (const key of Object.keys(giorno)) {
        if (key !== 'data' && key !== 'nota' && Array.isArray(giorno[key]) && !pasti.has(key)) {
          pasti.add(key);
        }
      }
    }

    return pasti.size
      ? Array.from(pasti)
      : ['colazione', 'pranzo', 'cena'];
  }

  private capitalize(text: string): string {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
  }

  setDataDritta(data: string) {
    let d = data.split('-')
    return d[2] + '-' + d[1] + '-' + d[0]
  }

  giornoDaData(data: string) {
    let d = new Date(data)
    let giorni = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato']
    let giorno = d.getDay()

    return giorni[giorno]
  }

  /** Crea il docDefinition pdfmake con impaginazione per N righe/pagina. */
  private buildDocDefinition(rows: Giorno[], rowsPerPage = 7, rangeLabel = ''): any {
    const pages = this.chunk(rows, rowsPerPage);
    const content: any[] = [];

    const pastoNomi = this.getPastoNomi(rows);

    pages.forEach((page, idx) => {

      const body = [
        [
          { text: 'Data', style: 'th' },
          ...pastoNomi.map(nome => ({ text: this.capitalize(nome), style: 'th' })),
          { text: 'Note', style: 'th' },
        ],
        ...page.map(g => {
          const pastiCells = pastoNomi.map(nome => ({
            text: this.mealToString((g as any)[nome] ?? []),
            style: 'td'
          }));
          return [
            { text: this.giornoDaData(g.data) + ' ' + this.setDataDritta(g.data), style: 'td' },
            ...pastiCells,
            { text: (g.nota ?? ''), style: 'td' },
          ];
        }),
      ];

      content.push({
        table: {
          headerRows: 1,
          widths: ['auto', ...pastoNomi.map(() => '*'), '*'],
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
  ): Promise<{ uri: string; fileName: string }> {

    const filtered = this.variabili.filterByDateRange(data, startISO, endISO);
    let startISODritta = this.setDataDritta(startISO);
    let endISODritta = this.setDataDritta(endISO);
    const label = `dal ${startISODritta} al ${endISODritta}`;
    const docDefinition = this.buildDocDefinition(filtered, rowsPerPage, label);

    // pdfmake -> base64
    //const pdfMake = await loadPdfMake();
    // const base64: string = await new Promise((resolve, reject) => {
    //   pdfMake.createPdf(docDefinition).getBase64((b64: string) => resolve(b64));
    // });



    //   const base64: string = await new Promise((resolve, reject) => {
    // const t = setTimeout(() => reject(new Error('pdfMake.getBase64: timeout (callback mai chiamata)')), 15000);

    // try {
    //   const pdf = pdfMake.createPdf(docDefinition);

    //   pdf.getBase64((b64: string) => {
    //     clearTimeout(t);
    //     resolve(b64);
    //   });
    // } catch (err) {
    //   clearTimeout(t);
    //   reject(err);
    // }
    // });

    const safeName = fileName || `pasti_${startISO}_${endISO}.pdf`;

    const pdf = pdfMake.createPdf(docDefinition);
    const [blob, base64] = await Promise.all([
      pdf.getBlob(),
      pdf.getBase64()
    ]);

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(`PDF non generato correttamente: ${safeName}`);
    }
    if (!base64 || typeof base64 !== 'string') {
      throw new Error(`Base64 PDF non generato correttamente: ${safeName}`);
    }

    if (this.lastGeneratedPdfSrc.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(this.lastGeneratedPdfSrc);
      } catch {
      }
    }

    this.lastGeneratedPdfSrc = URL.createObjectURL(blob);
    const exportPath = `pdf/${safeName}`;
    const { uri } = await Filesystem.writeFile({
      path: exportPath,
      data: base64,
      directory: Directory.Cache,
      recursive: true,
    });

    return { uri, fileName: safeName };
  }
}
