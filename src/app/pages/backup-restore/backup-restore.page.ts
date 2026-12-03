import { Component, ElementRef, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton
  , IonLabel, IonSegment, IonSegmentButton
} from '@ionic/angular';
import { ToastController, IonButton } from '@ionic/angular';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { BackupService } from '../../services/backup';
import { VariabiliService } from '../../services/variabili';
import { Storage } from '@ionic/storage-angular';

@Component({
  selector: 'app-backup-restore',
  templateUrl: './backup-restore.page.html',
  styleUrls: ['./backup-restore.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButton, IonButtons, IonBackButton
    , IonLabel, IonSegment, IonSegmentButton
  ]
})
export class BackupRestorePage implements OnInit {
  @ViewChild('fileInput', { static: false }) fileInput!: ElementRef<HTMLInputElement>;
  DATA_FILE = 'backup/pasti.json';

  tabSelezionato: string = 'pasti.json'
  dataBackup: string = ''

  constructor(private toastCtrl: ToastController
    , private bkService: BackupService
    , private variabili: VariabiliService
    , private storage: Storage
  ) { }

  async ngOnInit() {
    this.leggiDataBk()

  }
  ionViewDidEnter() {
    this.variabili.modaleHelp('backup');
  }

  async leggiDataBk() {
    let valore: any = await this.storage.get('dateBackup');
    if (!valore) {
      this.dataBackup = 'Nessun backup presente'
      return;
    }
    let bk = valore.filter((item: any) => {
      return item.file == this.tabSelezionato
    })
    if (bk && bk.length > 0) {
      this.dataBackup = bk[0].data.toISOString();
    } else {
      this.dataBackup = 'Nessun backup presente'
    }
  }

  async onSegmentChange(event: any) {
    this.leggiDataBk()
  }

  // Se vuoi passare un nome diverso, accetta un parametro
  async backup(): Promise<void> {
    this.DATA_FILE = 'backup/' + this.tabSelezionato;
    // 1) leggi il JSON dall’area dati dell’app
    const { data } = await Filesystem.readFile({
      path: this.DATA_FILE,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });

    // 2) scrivi un file temporaneo (Cache) da condividere
    const exportPath = `backup/${this.tabSelezionato}`;
    const { uri } = await Filesystem.writeFile({
      path: exportPath,
      data,
      directory: Directory.Cache,   // temporaneo e condivisibile
      encoding: Encoding.UTF8,
      recursive: true,
    });

    // 3) apri la share sheet (l’utente sceglie dove salvarlo)
    try {

      await Share.share({
        title: this.tabSelezionato,
        text: 'Esporta il backup dei dati',
        files: [uri],
        dialogTitle: 'Esporta backup',
        // mimeType: 'application/json' // opzionale, utile su Android
      });

      await this.setDataBackup();

      await this.toast('Backup completato');
    } catch (error) {
      await this.toast('Backup annullato');

    }
  }

  async setDataBackup() {
    //memorizzo data/ora del backup
    let valore: any = await this.storage.get('dateBackup');
    if (!valore) { valore = [] }
    let bk = valore.filter((item: any) => {
      return item.file == this.tabSelezionato
    })
    let d = new Date();
    if (!bk || bk.length == 0) {
      valore.push({ data: d, file: this.tabSelezionato })
    } else {
      bk[0].data = d;
      this.dataBackup=d.toISOString(); 
    }
    this.storage.set('dateBackup', valore);
  }

  pickFile() {
    this.fileInput.nativeElement.value = ''; // reset per poter riselezionare lo stesso file
    this.fileInput.nativeElement.click();
  }

  async onFileSelected(evt: Event) {
    try {
      const input = evt.target as HTMLInputElement;
      const file = input.files?.[0];
      if (!file) return;

      // consenti solo file .json
      const name = (file.name || '').toLowerCase();
      if (!name.endsWith('.json')) {
        await this.toast('Seleziona un file con estensione .json');
        input.value = '';
        return;
      }

      // 1) Leggi il contenuto come testo
      // WebView moderni supportano file.text(); altrimenti fallback su FileReader
      let text: string;
      if (typeof (file as any).text === 'function') {
        text = await (file as any).text();
      } else {
        text = await new Promise<string>((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result as string);
          fr.onerror = () => reject(fr.error);
          fr.readAsText(file);
        });
      }

      // 2) (opzionale) validazione minima
      JSON.parse(text); // se non è valido solleva


      this.DATA_FILE = 'backup/' + this.tabSelezionato;

      // 3) Scrivi in Directory.Data (sovrascrive se esiste)
      await Filesystem.writeFile({
        path: this.DATA_FILE,
        data: text,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true,
      });

      await this.setDataBackup();

      await this.bkService.restoreJsons();
      this.variabili.init();

      await this.toast('Ripristino completato ✅');
    } catch (err: any) {
      await this.toast(`Errore ripristino: ${err?.message ?? err}`);
    }
  }

  private async toast(message: string) {
    const t = await this.toastCtrl.create({ message, duration: 2500, position: 'bottom' });
    await t.present();
  }
}
