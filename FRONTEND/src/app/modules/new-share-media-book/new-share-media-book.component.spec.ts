import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewShareMediaBookComponent } from './new-share-media-book.component';

describe('NewShareMediaBookComponent', () => {
  let component: NewShareMediaBookComponent;
  let fixture: ComponentFixture<NewShareMediaBookComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewShareMediaBookComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewShareMediaBookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
