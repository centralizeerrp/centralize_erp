import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacilityStatusFormComponent } from './facility-status-form.component';

describe('FacilityStatusFormComponent', () => {
  let component: FacilityStatusFormComponent;
  let fixture: ComponentFixture<FacilityStatusFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FacilityStatusFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacilityStatusFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
