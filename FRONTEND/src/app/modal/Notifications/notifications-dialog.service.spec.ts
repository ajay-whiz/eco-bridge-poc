import { TestBed } from '@angular/core/testing';

import {NotificationsDialogService} from './notifications-dialog.service';

describe('NotificationsDialogService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: NotificationsDialogService = TestBed.inject(NotificationsDialogService);
    expect(service).toBeTruthy();
  });
});
