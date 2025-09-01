/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { ProQuetionAnswerService } from './pro-quetion-answer.service';

describe('Service: ProQuetionAnswer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProQuetionAnswerService]
    });
  });

  it('should ...', inject([ProQuetionAnswerService], (service: ProQuetionAnswerService) => {
    expect(service).toBeTruthy();
  }));
});
