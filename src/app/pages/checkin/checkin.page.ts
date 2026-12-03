import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { IonContent, NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { VariabiliService } from '../../services/variabili';

import { SplashScreen } from '@capacitor/splash-screen';

@Component({
  selector: 'app-checkin',
  templateUrl: './checkin.page.html',
  styleUrls: ['./checkin.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, FormsModule]
})
export class CheckinPage implements OnInit {

  constructor(private storage: Storage
    , private navCtrl: NavController
    , private variabili: VariabiliService) { }

  async ngOnInit() {
    const storedHelp = await this.storage.get('help');

    if (!this.variabili.primoGiornoSettimana) {
      this.variabili.primoGiornoSettimana = 0;
      this.storage.set('primoGiornoSettimana', this.variabili.primoGiornoSettimana);
    }

    if (!storedHelp) {
      const res = await fetch('assets/help.json'); // NON usare "src/assets..."
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.variabili.help = await res.json();
      //console.log('Help da assets', this.variabili.help)
      this.storage.set('help', this.variabili.help)
      this.navCtrl.navigateRoot('/app/tabs').then(() => {
        SplashScreen.hide();
      })

    } else {
      // Verifica se l'help di default è cambiato e fonde le novità senza perdere i flag "visto"
      //await this.verificaHelp(storedHelp);
      this.variabili.help = JSON.parse(JSON.stringify(storedHelp));

      this.navCtrl.navigateRoot('/app/tabs').then(() => {
        SplashScreen.hide();
      })
    }


    //console.log('help', this.variabili.help);
  }



  async verificaHelp(stored: any[]) {
    const res = await fetch('assets/help.json'); // NON usare "src/assets..."
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const defaults: any[] = await res.json();

    // Mantiene i testi di default aggiornati ma preserva i campi utente (es. "visto")
    const merged = [
      ...defaults.map(def => {
        const existing = stored?.find((h: any) => h.id === def.id);
        return { ...def, ...existing, visto: existing?.visto ?? def.visto ?? false };
      }),
      // Eventuali voci utente non più presenti nel file di default
      ...(stored?.filter((h: any) => !defaults.some(d => d.id === h.id)) ?? [])
    ];

    this.variabili.help = merged;
    await this.storage.set('help', merged);
  }
}
