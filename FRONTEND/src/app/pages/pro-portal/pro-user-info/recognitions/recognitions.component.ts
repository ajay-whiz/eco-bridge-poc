import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {FormArray, UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {Store} from '@ngrx/store';
import { Subject } from 'rxjs';
import * as moment from 'moment-timezone';
import * as op from 'object-path';

import {DATE_FORMAT, DATE_FORMAT2, DateValidator} from '../../../../constant';
import {BusinessService} from '../../../../_services/business/business.service';
import { ConfirmDialogService } from '../../../../modal/confirm/confirm-dialog.service';
import { log } from 'console';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-recognitions',
  templateUrl: './recognitions.component.html',
  styleUrls: ['./recognitions.component.scss'],
  standalone:false
})
export class RecognitionsComponent implements OnInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  public recognitionForm: UntypedFormGroup;
  public business: any;
  public proUser: any;
  public destroy$: any = new Subject<any>();
  public isAddMore: any = false;
  public isEnableSave: any = [];
  public allRecognitions: any = [];
  public getBusinessId: any;
  constructor(private formBuilder: UntypedFormBuilder, private businessService: BusinessService, private store: Store<any>,private confirmDialogService: ConfirmDialogService) {
  }

  ngOnInit() {
    // this.createRecognitionsForm();
    this.getProUser();
    this.allRecognitions = op.get(this.business, "recognitions", []);
    this.getBusinessId = op.get(this.business, "_id");
    if (this.allRecognitions.length == 0) { 
      this.onAddRecognitions(true);
    }
  }

  getProUser() {
    this.store.select('pro')
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, 'business');
          // this.updateRecognitionsForm();
        }
      });
  }

  async onAddRecognitions(event) {
    if (event) {
      const data = {
        org: '',
        tagline: '',
        provided_at: '',
        seq: ''
      }
      this.allRecognitions.push(data);
    }
  }

  // delete testimonail
  async onDeletRecognitions(data) {
    const title: any = "Delete testimonial?";
    const message: any = "Are you sure want to delete this testimonial?";
    const res = await this.confirmDialogService.confirm(title, message);
    if (res) {
      if (data.id == null && data.index >= 0) {
       this.allRecognitions.splice(data.index,1);
       if (this.allRecognitions.length == 0) {
        this.onAddRecognitions(true);
      }
      } else {
        this.businessService
        .deleteRecognitions(this.business._id, data.id)
        .subscribe(async (delRes) => {
          if (delRes["status"] === "success") {
            this.allRecognitions.splice(data.index, 1);
            if (this.allRecognitions.length == 0) {
              this.onAddRecognitions(true);
            }
          } else {
            await this.confirmDialogService.confirm(
              "Error",
              delRes["message"] || "Something went wrong."
            );
          }
        });

      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
    
  }
