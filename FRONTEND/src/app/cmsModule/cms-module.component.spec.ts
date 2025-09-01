import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CmsModuleComponent } from './cms-module.component';

describe('CmsModuleComponent', () => {
  let component: CmsModuleComponent;
  let fixture: ComponentFixture<CmsModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CmsModuleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CmsModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
