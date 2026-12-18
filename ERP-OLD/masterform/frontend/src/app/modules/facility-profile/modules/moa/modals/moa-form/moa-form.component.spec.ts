import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoaFormComponent } from './moa-form.component';

describe('MoaFormComponent', () => {
  let component: MoaFormComponent;
  let fixture: ComponentFixture<MoaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoaFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoaFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
