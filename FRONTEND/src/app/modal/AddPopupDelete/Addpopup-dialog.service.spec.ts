import {TestBed} from '@angular/core/testing';

import {AddpopupDialogService} from './Addpopup-dialog.service';

describe('DeleteDialogService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: AddpopupDialogService = TestBed.inject(AddpopupDialogService);
    expect(service).toBeTruthy();
  });
});
