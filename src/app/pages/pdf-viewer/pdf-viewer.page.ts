import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar,IonButtons, IonBackButton } from '@ionic/angular';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { ActivatedRoute } from '@angular/router';
import { PdfPastiService } from '../../services/pdf-pasti';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.page.html',
  styleUrls: ['./pdf-viewer.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, FormsModule, PdfViewerModule, IonButtons, IonBackButton]
})
export class PdfViewerPage implements OnInit {
  src = '';

  constructor(private route: ActivatedRoute, private pdfPasti: PdfPastiService) { }

  ngOnInit() {
    this.src = this.route.snapshot.queryParamMap.get('src') ?? this.pdfPasti.lastGeneratedPdfSrc ?? '';
  }

}
