import { Component, EventEmitter, Input, OnInit, Output, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from '@angular/common';
import {
  AbstractControl,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { DATE_FORMAT, DATE_FORMAT2, DATE_FORMAT5, DateValidator } from "../../../../constant";
import  moment from "moment";
import { BusinessService } from "../../../../_services/business/business.service";
import { Store } from "@ngrx/store";

@Component({
  selector: "app-testimonialsform",
  templateUrl: "./testimonialsform.component.html",
  styleUrls: ["./testimonialsform.component.scss"],
  standalone:false
})
export class TestimonialsformComponent implements OnInit {
  form: UntypedFormGroup;
  @Input() data: any = {};
  @Input() length;
  @Input() index;
  @Input() getBusinessId;
  @Output() onDelete = new EventEmitter();
  @Output() onAdd = new EventEmitter();
  @Output() onSave = new EventEmitter();
  public saveButtonText: string = 'Save';
  public formSaved = false;

  public providedDate: any = '';

  constructor(private fb: UntypedFormBuilder,
    private businessService: BusinessService,
    private store: Store<any>,
    @Inject(PLATFORM_ID) private platformId: Object) {}

  get f(){
    return this.form.controls;
  }

  ngOnInit() {
    this.form = this.fb.group({
      testimonial: ["", [Validators.required, Validators.maxLength(500)]],
      provider: [""],
      relationship: [""],
      provided_at: ["", [DateValidator.dateValidator]],
      seq : [""],
      isDateEdit: [false],
    });
    if (this.data) {
      const provided_at = this.data.provided_at ? moment(this.data.provided_at).format(DATE_FORMAT) : '';
      this.form.patchValue({
        testimonial: this.data.testimonial,
        provider: this.data.provider,
        relationship: this.data.relationship,
        provided_at: provided_at,
        seq : this.index+1
      });
      // this.getConvertedDate(provided_at);
      this.formSaved = true;
    }
    if (this.form.get("testimonial").value !== "") {
      this.formValidation(this.form.get("testimonial").value);
    }

    // this.form.valueChanges.pipe().subscribe(res => {
    //   if (this.form.valid) { 
    //     this.saveButtonText = 'Save';
    //     this.formSaved = false;
    //   } else{
    //     this.formSaved = true;
    //   }
    // })

    this.form.get("testimonial").valueChanges.pipe().subscribe((res) => {
        this.formValidation(res);
    });
  }

  
  resetBtnName(){
    this.formSaved = false;
    this.saveButtonText = 'Save'
  }

  formValidation(res){
    if (res !== "") {
      this.form.controls["relationship"].setValidators([
        Validators.required,
        Validators.maxLength(30),
      ]);
      this.form.controls["provider"].setValidators([
        Validators.required,
        Validators.maxLength(30),
      ]);
      this.form.controls["provided_at"].setValidators([Validators.required, DateValidator.dateValidator]);
    } else {
      this.form.controls["relationship"].clearValidators();
      this.form.controls["provider"].clearValidators();
      this.form.controls["provided_at"].clearValidators();
    }
    this.form.get("relationship").updateValueAndValidity();
    this.form.get("provider").updateValueAndValidity();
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
    const data = { ...this.form.getRawValue(), _id: id }
    delete data.isDateEdit;
    if (data) {
      data.provided_at = moment(data.provided_at, DATE_FORMAT).valueOf();
      if (data._id) {
        await this.businessService.updateTestimonials(
          this.getBusinessId,
          data
        );
        this.saveButtonText = 'Saved';
      } else {
        delete data._id;
        const response:any = await this.businessService.addTestimonials(
          this.getBusinessId,
          data
        );
        if (response && response.data.length > 0) {
          const data = response.data.find(res => res.seq === this.index+1);
          this.data._id = data._id;
        }
        this.saveButtonText = 'Saved';
      }
    }
  }

  
}
