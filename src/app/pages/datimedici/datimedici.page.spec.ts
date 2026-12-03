import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DatimediciPage } from './datimedici.page';

describe('DatimediciPage', () => {
  let component: DatimediciPage;
  let fixture: ComponentFixture<DatimediciPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(DatimediciPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
