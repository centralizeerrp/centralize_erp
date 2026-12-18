import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MayorsModalComponent } from './mayors-modal.component';

describe('MayorsModalComponent', () => {
  let component: MayorsModalComponent;
  let fixture: ComponentFixture<MayorsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MayorsModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MayorsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
