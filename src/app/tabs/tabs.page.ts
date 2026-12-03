import { Component, EnvironmentInjector, inject, ChangeDetectionStrategy } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { alarmOutline, fastFoodOutline,informationCircleOutline, printOutline,cloudUploadOutline, cogOutline, addCircle } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);

  constructor() {
    addIcons({ alarmOutline, fastFoodOutline,informationCircleOutline,printOutline,cloudUploadOutline, cogOutline, addCircle });
  }
}
