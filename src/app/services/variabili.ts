import { Injectable, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BackupService } from './backup';
import { ModalController } from '@ionic/angular';
import { HelpPage } from '../pages/help/help.page';


type Pietanza = { nome: string; nota?: string };
type Giorno = {
  data: string; // "yyyy-mm-dd"
  nota?: string;
  colazione?: Pietanza[];
  pranzo?: Pietanza[];
  cena?: Pietanza[];
  [key: string]: any;
};

@Injectable({
  providedIn: 'root'
})
export class VariabiliService {
  cibo: any = []
  pasti: any = []
  tipoPasto: any = []
  note: any = []

  datiMedici: any = {}


  help: any = []

  primoGiornoSettimana: number = 0;

  constructor(private storage: Storage
    , private modalCtrl: ModalController
    , private backup: BackupService) {


    // this.storage.get('primoGiornoSettimana').then((value: any) => {
    //   this.primoGiornoSettimana =parseInt(value);
    // });
    this.init();
  }

  async init() {
    try {
      await this.backup.restoreJsons();
    } catch (error) {

    }

    let datiMedici: any = await this.storage.get('datiMedici')
    if (!datiMedici) {
      const res = await fetch('/assets/datimedici.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      datiMedici = await res.json(); // <any> o tipizza con un'interfaccia
      this.storage.set('datiMedici', datiMedici)
    }

    //console.log('datiMedici', datiMedici)
    this.datiMedici = datiMedici

    let cibo: any = await this.storage.get('cibo')
    if (!cibo) {
      const res = await fetch('/assets/cibo.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cibo = await res.json(); // <any> o tipizza con un'interfaccia
      this.storage.set('cibo', cibo)
    }

    //console.log('cibo', cibo)
    this.cibo = cibo

    let pasti: any = await this.storage.get('pasti')
    if (!pasti) {
      const res = await fetch('/assets/pasti.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      pasti = await res.json(); // <any> o tipizza con un'interfaccia
      this.storage.set('pasti', pasti)
    }

    //console.log('pasti', pasti)
    this.pasti = pasti

    let note: any = await this.storage.get('note')
    if (!note) {
      const res = await fetch('/assets/note.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      note = await res.json(); // <any> o tipizza con un'interfaccia
      this.storage.set('note', note)
    }

    //console.log('note', note)
    this.note = note


    let tipoPasto: any = await this.storage.get('tipo')
    if (!tipoPasto) {
      const res = await fetch('/assets/tipopasto.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      tipoPasto = await res.json(); // <any> o tipizza con un'interfaccia
      this.storage.set('tipo', tipoPasto)
    }

    //console.log('tipoPasto', tipoPasto)
    this.tipoPasto = tipoPasto

    this.backup.backupJsons();

    

  }


  async modaleHelp(id: string, visualizza?: boolean) {
    if (!visualizza) { visualizza = false; }
    let voce = this.help.filter((item: any) => item.id === id);
    if (voce.length == 0) { return; }
    if (voce[0].visto && !visualizza) { return; }

    const modal = await this.modalCtrl.create({
      component: HelpPage,
      componentProps: {
        help: voce[0]
      }
    });
    modal.present();

    const { data, role } = await modal.onWillDismiss();
    voce[0].visto = true;
    this.storage.set('help', this.help);
  }

  toYMD(date: Date): string {
    if (!(date instanceof Date) || isNaN(+date)) throw new Error('Invalid Date');
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0'); // mesi 0-11
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }


  getWeekBounds(input: Date) {
    const d = input;
    // 0=Dom, 1=Lun, ..., 6=Sab
    const dow = d.getDay();

    // Domenica della settimana
    const start = new Date(d.getFullYear(), d.getMonth(), (d.getDate() - dow + this.primoGiornoSettimana));
    start.setHours(0, 0, 0, 0);

    // Sabato (domenica + 6)
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { inizio: start, fine: end }

  }

  /** Converte ISO 'yyyy-mm-dd' in Date locale (mezzanotte). */
  dateFromISO(d: string): Date {
    // gestisce anche "2025-08-21"
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, (m - 1), day, 0, 0, 0, 0);
  }



  /** Filtra per data inclusiva. Se start > end, li scambia. */
  filterByDateRange(data: Giorno[], startISO: string, endISO: string): Giorno[] {
    let start = this.dateFromISO(startISO);
    let end = this.dateFromISO(endISO);
    if (start > end) [start, end] = [end, start];
    return (data ?? []).filter(g => {
      const d = this.dateFromISO(g.data);
      return d >= start && d <= end;
    })  //.sort((a, b) => +this.dateFromISO(b.data) - +this.dateFromISO(a.data)); // es: dal più recente
  }
}
