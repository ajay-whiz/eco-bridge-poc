import { Component, ElementRef, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ViewChild } from "@angular/core";
import { AlertDialogService } from "./../../../modal/alert/alert-dialog.service";
 
@Component({
  selector: "app-error-form",
  templateUrl: "./error-form.html",
  styleUrls: ["./error-form.scss"],
  standalone:false
})
export class ErrorFormComponent implements OnInit {
  @ViewChild("myInput") myInputVariable: ElementRef;

  feedbackForm!: FormGroup;
  submitted: boolean = false;
  

  get f() {
    return this.feedbackForm.controls;
  }

 

  constructor(
     private alertService: AlertDialogService
  ) {}

  ngOnInit(): void {
    
  }

  
   
}
