import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhilhealthFormComponent } from './philhealth-form.component';

describe('PhilhealthFormComponent', () => {
  let component: PhilhealthFormComponent;
  let fixture: ComponentFixture<PhilhealthFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PhilhealthFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhilhealthFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
