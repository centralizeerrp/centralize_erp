import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoaMovementDetailsComponent } from './moa-movement-details.component';

describe('MoaMovementDetailsComponent', () => {
  let component: MoaMovementDetailsComponent;
  let fixture: ComponentFixture<MoaMovementDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoaMovementDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoaMovementDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
