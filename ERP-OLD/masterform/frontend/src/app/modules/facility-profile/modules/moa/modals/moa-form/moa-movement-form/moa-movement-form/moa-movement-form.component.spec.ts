import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoaMovementFormComponent } from './moa-movement-form.component';

describe('MoaMovementFormComponent', () => {
  let component: MoaMovementFormComponent;
  let fixture: ComponentFixture<MoaMovementFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoaMovementFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoaMovementFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
