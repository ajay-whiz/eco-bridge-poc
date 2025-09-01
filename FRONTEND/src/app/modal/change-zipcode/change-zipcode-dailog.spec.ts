import {TestBed} from '@angular/core/testing';

import {ZipcodeDialogService} from './change-zipcode-dailog.service';

describe('ZipcodeDialogService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: ZipcodeDialogService = TestBed.inject(ZipcodeDialogService);
    expect(service).toBeTruthy();
  });
});
