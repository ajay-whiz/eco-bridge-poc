import {TestBed} from '@angular/core/testing';

import {DeleteDialogService} from './delete-dialog.service';

describe('DeleteDialogService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: DeleteDialogService = TestBed.inject(DeleteDialogService);
    expect(service).toBeTruthy();
  });
});
