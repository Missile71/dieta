import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UtilityPage } from './utility.page';

describe('UtilityPage', () => {
  let component: UtilityPage;
  let fixture: ComponentFixture<UtilityPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UtilityPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
