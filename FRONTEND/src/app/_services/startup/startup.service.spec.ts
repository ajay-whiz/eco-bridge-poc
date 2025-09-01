import {TestBed} from '@angular/core/testing';

import {StartupService} from './startup.service';

describe('StartupService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: StartupService = TestBed.inject(StartupService);
    expect(service).toBeTruthy();
  });
});
