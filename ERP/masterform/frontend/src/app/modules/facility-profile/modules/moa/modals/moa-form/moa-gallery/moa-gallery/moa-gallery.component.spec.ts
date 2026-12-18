import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoaGalleryComponent } from './moa-gallery.component';

describe('MoaGalleryComponent', () => {
  let component: MoaGalleryComponent;
  let fixture: ComponentFixture<MoaGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoaGalleryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoaGalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
