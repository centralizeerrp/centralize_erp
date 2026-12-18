import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobileDataFormComponent } from './mobile-data-form.component';

describe('MobileDataFormComponent', () => {
  let component: MobileDataFormComponent;
  let fixture: ComponentFixture<MobileDataFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MobileDataFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobileDataFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
