import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { UntypedFormBuilder, UntypedFormGroup, NgForm } from "@angular/forms";
import { DeleteComponent } from "../delete/delete.component";
import { ZipcodeDialogService } from "../../modal/change-zipcode/change-zipcode-dailog.service";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
@Component({
selector: "app-change-zipcode",
  templateUrl: "./change-zipcode.component.html",
  styleUrls: ["./change-zipcode.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class ZipcodeComponent implements OnInit {
  public user: any;
  public city!: string;
  public st!: string;
  public errorMessage = "Please enter a valid 5-digit zipcode.";
  public userLocation: any;
  public currentZip: any;
  public companyContactRegdForm: UntypedFormGroup;
  public sessionUserLocation;
  public isButtonEnabled: boolean = false;
  public destroy$: any = new Subject<any>();
  public findPros = false;
  public findProsLink:string;


  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private formbuilder: UntypedFormBuilder,
    public changezip: ZipcodeDialogService,
    private dialogRef: MatDialogRef<DeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.userLocation = JSON.parse(localStorage.getItem('userLocation') || 'null');
      this.currentZip = JSON.parse(localStorage.getItem('searchZipcode') || 'null');
    }
    this.changezip.sessionUserLocation.pipe(takeUntil(this.destroy$)).subscribe(res => {
      if(res){
        this.sessionUserLocation = res;
      }
    })
  }

  ngOnInit() {
    this.companyContactRegdForm = this.formbuilder.group({
        zipcode: [(this.sessionUserLocation && this.sessionUserLocation.zip) || (this.userLocation && this.userLocation.zip) || this.currentZip],
        remember_me: this.sessionUserLocation.remember === null ? false : this.sessionUserLocation.remember
      });
    this.findProsLink = `find-pros/details`;
    this.onKeypressEvent('default'); // to get default location values
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }
  onKeypressEvent(event: any) {
    this.isButtonEnabled = false;
    if (this.companyContactRegdForm.value.zipcode.length >= 5 && event.keyCode !== 13) {
      const zipcode = this.companyContactRegdForm.value.zipcode;
      this.changezip.getUserCity(zipcode).then((res: any) => {
        if(res.zip_status == 'invalid'){
          this.errorMessage = 'Zipcode does not exist. Please try again.',
          this.isButtonEnabled = false;
          this.city = "";
          this.st = "";
          this.findPros = false;
        } else if(res.zip_status == 'outside') {
          this.errorMessage = 'Zipcode is outside current coverage area. See ';
          this.findPros = true;
          this.city = "";
          this.st = "";
          this.isButtonEnabled = false;
        } else if(res.zip_status == 'valid'){
          this.errorMessage = 'Please enter a valid 5-digit zipcode.';
          this.findPros = false;
          this.city = res.data[0].city;
          this.st = res.data[0].st;
          this.isButtonEnabled = true;
        }

        // if (res.data.length && this.companyContactRegdForm.value.zipcode.length >= 5) {
        //   this.errorMessage = "Please enter a valid 5-digit zipcode.";
        //   this.findPros = false;
        //   this.city = res.data[0].city;
        //   this.st = res.data[0].st;
        //   this.isButtonEnabled = true;
        // } else if (this.companyContactRegdForm.value.zipcode.length > 5 && !res.data.length) {
        //   console.log('else if', this.companyContactRegdForm.value.zipcode.length > 5 && !res.data.length)
        //   this.errorMessage = `Zipcode outside coverage area`;
        //   this.findPros = true;
        //   this.city = "";
        //   this.st = "";
        //   this.isButtonEnabled = false;
        // } else if (
        //   this.companyContactRegdForm.value.zipcode.length <= 5 &&
        //   res.data.length
        // ) {
        //   this.errorMessage = "Please enter a valid 5-digit zipcode.";
        //   this.findPros = false;
        //   this.city = res.data[0].city;
        //   this.st = res.data[0].st;
        // } else if (
        //   this.companyContactRegdForm.value.zipcode.length === 5 &&
        //   !res.data.length
        // ) {
        //   this.errorMessage = `Zipcode outside coverage area`;
        //   this.findPros = true;
        //   this.city = "";
        //   this.st = "";
        //   this.isButtonEnabled = false;
        // } else {
        //   console.error(this.errorMessage);
        //   this.city = "";
        //   this.st = "";
        //   this.isButtonEnabled = false;
        // }
      });
    } else {
      this.errorMessage = "Please enter a valid 5-digit zipcode.";
      this.findPros = false;
      this.city = '';
      this.st = '';
    }
    // console.log(this.companyContactRegdForm.value);
  }
  //  postzipcode(zipcode) {
  //   if (op.get(this.user, "_id")) {
  //     const data = { _id: zipcode, user_id: this.user._id, duration: 0 };
  //     this.changezip.postzipcode(data);
  //   }

  saveZipcode() {
    const remember_me: any = this.companyContactRegdForm.value.remember_me;
    const zip = this.companyContactRegdForm.value.zipcode;
    // const sessionUserLocationDetail = {
    //   searchCity: this.city,
    //   searchState:this.st,
    //   searchZipcode: this.companyContactRegdForm.value.zipcode,
    //   rememberMe: remember_me
    // }
    const data:any = {
      location: {
          city: this.city,
          state: this.st,
          zip: this.companyContactRegdForm.value.zipcode,
          remember: this.companyContactRegdForm.value.remember_me === null ? false : this.companyContactRegdForm.value.remember_me
      }
    }
    // if(this.companyContactRegdForm.value.remember_me){
      this.changezip.setRemembarMe(data).catch((err) => console.error(err));
    // } else{
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('searchZipcode', zip);
        localStorage.setItem('rememberMe', remember_me);
        localStorage.setItem('searchCity', this.city);
        localStorage.setItem("searchState", this.st);
      }
    // if(data.location.remember)
    // localStorage.setItem("rememberZip", data.location.remember);
    this.closeDialog(true);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}


