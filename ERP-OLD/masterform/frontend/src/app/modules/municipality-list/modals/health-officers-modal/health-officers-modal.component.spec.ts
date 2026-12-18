import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthOfficersModalComponent } from './health-officers-modal.component';

describe('HealthOfficersModalComponent', () => {
  let component: HealthOfficersModalComponent;
  let fixture: ComponentFixture<HealthOfficersModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HealthOfficersModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HealthOfficersModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
