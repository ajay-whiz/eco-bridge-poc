import { ProQuetionAnswerService } from './../../../_services/pro-quetion-answer/pro-quetion-answer.service';
import { SpaceValidator } from './../../../constant/index';
import { Component, Inject, OnInit } from "@angular/core";
import { UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';

@Component({
selector: "app-edit-answer-model",
  templateUrl: "./edit-answer-model.component.html",
  styleUrls: ["./edit-answer-model.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class EditAnswerModelComponent implements OnInit {

  public answerForm: UntypedFormGroup;
  public submitted: any = false;

  constructor(
    private dialogRef: MatDialogRef<EditAnswerModelComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
    private formBuilder: UntypedFormBuilder,
    private proQuetionAnswerService: ProQuetionAnswerService
  ) {
    this.createForm();
  }

  get f() {
    return this.answerForm.controls;
  }

  ngOnInit() {
    console.log(this.data, 'data')
    this.answerForm.patchValue({answer: this.data.questionData.answer})
  }

  createForm(){
    this.answerForm = this.formBuilder.group({
      answer: ['', [Validators.required, SpaceValidator.cannotContainSpace]]
    })
  }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
  }

  onSubmit(){
    if (!this.submitted) {
      this.submitted = true;
    }
    if (this.answerForm.invalid) {
      return;
    }

    const payload = {
      business: this.data.business,
      location: this.data.location,
      answer: this.answerForm.value.answer,
    }

    this.proQuetionAnswerService.editAnswer(this.data?.questionId, payload).then((res: any) => {
      console.log(res, 'res aaa')
      if(res){
        this.closeDialog(true);
      }
    })
  }

}
