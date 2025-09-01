import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadingImgesComponent } from './uploading-imges.component';

describe('UploadingImgesComponent', () => {
  let component: UploadingImgesComponent;
  let fixture: ComponentFixture<UploadingImgesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UploadingImgesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadingImgesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
