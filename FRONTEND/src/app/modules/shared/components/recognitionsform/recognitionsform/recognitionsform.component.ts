import { Component, EventEmitter, Input, OnInit, Output, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators} from "@angular/forms";
import { DATE_FORMAT, DATE_FORMAT2,  DATE_FORMAT5,  DateValidator } from '../../../../../constant';
import  moment from "moment";
import { BusinessService } from '../../../../../_services/business/business.service';

@Component({
  selector: 'app-recognitionsform',
  templateUrl: './recognitionsform.component.html',
  styleUrls: ['./recognitionsform.component.scss'],
  standalone:false
})
export class RecognitionsformComponent implements OnInit {
  form:UntypedFormGroup;
  @Input() data: any = {};
  @Input() length;
  @Input() index;
  @Input() getBusinessId;
  @Input() isDateEdit;
  @Output() onDelete = new EventEmitter();
  @Output() onAdd = new EventEmitter();
  @Output() onSave = new EventEmitter();
  public saveButtonText: string = 'Save';

  public providedDate: any = '';
  public formSaved:boolean = false; 

  constructor(
    private fb: UntypedFormBuilder,
    private businessService: BusinessService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  get f(){
    return this.form.controls;
  }

  ngOnInit() {
    this.form = this.fb.group({
      org: ["",[Validators.required, Validators.maxLength(70)]],
      tagline: ["", [Validators.required, Validators.maxLength(70)]],
      provided_at: ["", [DateValidator.dateValidator]],
      seq: [""],
      isDateEdit: [false],
    });
    if (this.data) {
      const provided_at = this.data.provided_at ? moment(this.data.provided_at).format(DATE_FORMAT) : '';
      this.form.patchValue({
        org: this.data.org,
        tagline: this.data.tagline,
        provided_at: provided_at,
        seq: this.index + 1
      });
      // this.getConvertedDate(provided_at);
      this.formSaved = true
    }
    if (this.form.get("org").value !== "") {
      this.formValidation(this.form.get("org").value);
    }
    this.form.get("org").valueChanges.pipe().subscribe((res) => {
      this.saveButtonText = 'Save';
        this.formValidation(res);
    });
    // this.form.valueChanges.pipe().subscribe(res =>{
    //   if (this.form.valid) { 
    //     if(res?.isDateEdit) {
    //       this.formSaved = true;
    //     } else {
    //       this.formSaved = false;
    //     }
    //     this.saveButtonText = 'Save';
    //   } else{
    //     this.formSaved = true;
    //   }
    // })
  }

  resetBtnName(){
    this.formSaved = false;
    this.saveButtonText = 'Save'
  }

  formValidation(res){
    if (res !== "") {
      this.form.controls["tagline"].setValidators([
        Validators.required,
        Validators.maxLength(70),
      ]);
      this.form.controls["provided_at"].setValidators([Validators.required, DateValidator.dateValidator]);
    } else {
      this.form.controls["tagline"].clearValidators();
      this.form.controls["provided_at"].clearValidators();
    }
    this.form.get("tagline").updateValueAndValidity();
    this.form.get("provided_at").updateValueAndValidity();
  }

  toggleDateView(intIndex: any, isDateEdit: any) {
    this.form.patchValue({ isDateEdit: !isDateEdit });
    if(this.form.get("provided_at").invalid){
      const provided_at = moment(this.form.get("provided_at").value, DATE_FORMAT5).format(DATE_FORMAT)
      this.form.patchValue({
        provided_at: provided_at
      })
    }
    setTimeout(() => {
      if (isPlatformBrowser(this.platformId)) {
        const inputEle: any = document.getElementById(`dateProvided${intIndex}`);
        if (inputEle) {
          inputEle.focus();
        }
      }
    }, 100);
  }

  getConvertedDate(d: string) {
    if (d !== '') {
      if (d == moment(d, DATE_FORMAT2).format(DATE_FORMAT2)) {
        this.form.controls["provided_at"].patchValue(d);
        this.providedDate = d ? moment(d, DATE_FORMAT2).format(DATE_FORMAT) : DATE_FORMAT;
      } else{
        this.form.controls["provided_at"].patchValue(
          moment(d, DATE_FORMAT).format(DATE_FORMAT2)
          );
          this.providedDate = d ? moment(d, DATE_FORMAT).format(DATE_FORMAT) : DATE_FORMAT;
        }
    }
  }

  getConvertedDateNew(d: string) {
    return d ? moment(d, DATE_FORMAT).format(DATE_FORMAT2) : DATE_FORMAT;
  }

  // Add testimonial
  addTestimonial() {
    this.onAdd.emit(true);
  }

  // delete testimonial
  deleteTestimonial(index, id) {
    const data = {
      index : index,
      id : id
    }
    this.onDelete.emit(data);
  }

  // save testimonial
  async saveTestimonial(id) {
    this.formSaved = true;
    this.saveButtonText = 'Saving';
    const data = { ...this.form.getRawValue(), _id: id };
    delete data.isDateEdit;
    if (data) {
      data.provided_at = moment(data.provided_at, DATE_FORMAT).valueOf();
      if (data._id) {
        await this.businessService.updateRecognitions(
          this.getBusinessId,
          data
        );
        this.saveButtonText = 'Saved';
      } else {
        delete data._id;
        const response: any = await this.businessService.addRecognitions(
          this.getBusinessId,
          data
        );
        if(response && response.data.length > 0) {
          const data = response.data.find(res => res.seq === this.index + 1);
          this.data._id = data._id;
        }
        this.saveButtonText = 'Saved';
      }
    }
  }
}
