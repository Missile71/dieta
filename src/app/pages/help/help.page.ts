import { Component, input, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar,ModalController, IonButton, IonButtons, IonBackButton,
   IonFooter, IonLabel, IonList, IonItem } from '@ionic/angular';
import { VariabiliService } from '../../services/variabili';

@Component({
  selector: 'app-help',
  templateUrl: './help.page.html',
  styleUrls: ['./help.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, IonButton, IonBackButton, IonButtons, IonFooter, IonLabel, IonList, IonItem]
})
export class HelpPage implements OnInit {
 help: any;
 listaHelp: any;
 helptmp: any = undefined;

  constructor(private modalCtrl: ModalController
    , public variabili: VariabiliService
  ) { }

 async ngOnInit() {
     const res = await fetch('assets/help.json'); // NON usare "src/assets..."
      this.listaHelp = await res.json();
  }

  vistaHelp(item:any){
    this.helptmp=item;
  }

  cancel() {
    if (this.help){
    this.modalCtrl.dismiss(null, 'cancel');
      }
      this.helptmp=undefined
  }

}
