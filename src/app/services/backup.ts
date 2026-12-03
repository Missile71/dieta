// backup.service.ts
import { Injectable } from '@angular/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Storage } from '@ionic/storage-angular';
import { VariabiliService } from './variabili';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly dir = 'backup'; // /data/data/<package>/files/backup/

  constructor(private storage: Storage
  ) { }


  /** Salva i due JSON dallo Storage in file interni (inclusi nel backup) */
  async backupJsons() {
    let [cibo, pasti, note, datiMedici, tipo] = await Promise.all([
      this.storage.get('cibo'),
      this.storage.get('pasti'),
      this.storage.get('note'),
      this.storage.get('datiMedici'),
      this.storage.get('tipo'),
    ]);

    //console.log('backupJsons cibo', cibo)
    //console.log('backupJsons pasti', pasti)
    //console.log('backupJsons note', note)
    //console.log('backupJsons datiMedici', datiMedici)
    //console.log('backupJsons tipoPasti', tipo)

    // crea la cartella se non esiste
    try {
      await Filesystem.mkdir({
        path: this.dir,
        directory: Directory.Data,
        recursive: true,
      });
    } catch { /* se esiste già, ok */ }

    // scrivi i file
    await Promise.all([
      Filesystem.writeFile({
        path: `${this.dir}/cibo.json`,
        data: JSON.stringify(cibo ?? {}),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.writeFile({
        path: `${this.dir}/pasti.json`,
        data: JSON.stringify(pasti ?? {}),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.writeFile({
        path: `${this.dir}/note.json`,
        data: JSON.stringify(note ?? {}),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.writeFile({
        path: `${this.dir}/datimedici.json`,
        data: JSON.stringify(datiMedici ?? {}),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.writeFile({
        path: `${this.dir}/tipopasto.json`,
        data: JSON.stringify(tipo ?? {}),
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
    ]);

  }

  /** Ripristina dai file interni allo Storage */
  async restoreJsons() {
    const [ciboFile, pastiFile, noteFile, mediciFile, tipoFile] = await Promise.all([
      Filesystem.readFile({
        path: `${this.dir}/cibo.json`,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.readFile({
        path: `${this.dir}/pasti.json`,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.readFile({
        path: `${this.dir}/note.json`,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.readFile({
        path: `${this.dir}/datimedici.json`,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
      Filesystem.readFile({
        path: `${this.dir}/tipopasto.json`,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
      }),
    ]);


    let cibo = ciboFile.data + ''
    let pasti = pastiFile.data + ''
    let note = noteFile.data + ''
    let medici = mediciFile.data + ''
    let tipo = tipoFile.data + ''


    //console.log('restoreJsons cibo', cibo)
    //console.log('restoreJsons pasti', pasti)
    //console.log('restoreJsons note', note)
    //console.log('restoreJsons medici', medici)
    //console.log('restoreJsons tipoPasti', tipo)

    if (!cibo) {
      const res = await fetch('assets/cibo.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cibo = await res.json();
      //console.log('Cibo da assets', cibo)
    }

    if (!pasti) {
      const res = await fetch('assets/pasti.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      pasti = await res.json();
      //console.log('Pasti da assets', pasti)
    }

    if (!note) {
      const res = await fetch('assets/note.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      note = await res.json();
      //console.log('Note da assets', note)
    }

    if (!medici) {
      const res = await fetch('assets/datimedici.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      medici = await res.json();
      //console.log('datiMedici da assets', medici)
    }

    if (!tipo) {
      const res = await fetch('assets/tipopasto.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      tipo = await res.json();
      //console.log('tipopasto da assets', tipo)
    }

    await Promise.all([
      this.storage.set('cibo', JSON.parse(cibo)),
      this.storage.set('pasti', JSON.parse(pasti)),
      this.storage.set('note', JSON.parse(note)),
      this.storage.set('datiMedici', JSON.parse(medici)),
      this.storage.set('tipo', JSON.parse(tipo)),
    ]);

    
  }
}
