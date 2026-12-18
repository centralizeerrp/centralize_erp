import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhilhealthAccreditationsComponent } from './philhealth-accreditations.component';

describe('PhilhealthAccreditationsComponent', () => {
  let component: PhilhealthAccreditationsComponent;
  let fixture: ComponentFixture<PhilhealthAccreditationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PhilhealthAccreditationsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PhilhealthAccreditationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
