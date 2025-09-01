import { UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChatService } from '../../../_services/chat/chat.service';
import { NgxSpinnerService } from 'ngx-spinner';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {ReactiveFormsModule} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
@Component({
selector: "app-flag-message",
  templateUrl: "./flag-message.component.html",
  styleUrls: ["./flag-message.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, ReactiveFormsModule, FormsModule, MatFormFieldModule, MatInputModule, MatCheckboxModule]
})
export class FlagMessageComponent implements OnInit {
  public flagTab: any[] = [
    {
      value: "spam",
      lable: "Spam",
    },
    {
      value: "offensive",
      lable: "Offensive",
    },
    {
      value: "custom",
      lable: "Enter text",
    },
  ];
  public currentItem:string = 'spam';
  public flagForm:UntypedFormGroup;
  constructor(
    private dialogRef: MatDialogRef<FlagMessageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb:UntypedFormBuilder,
    private chatService:ChatService,
    private spinner: NgxSpinnerService,
  ) {
    this.flagForm = this.fb.group({
      complainText:['']
    });
    this.flagForm.controls['complainText'].disable();
  }

  ngOnInit() { }

  closeDialog(flag: any) {
    this.dialogRef.close(flag);
    this.currentItem = 'spam';
    this.flagForm.reset();
  }

  public getItem(value) {
    this.currentItem = value;
    if(this.currentItem == 'spam' || this.currentItem == 'offensive'){
      this.flagForm.reset();
      this.onSubmitReport();
    }else if(this.currentItem == 'custom'){
      this.flagForm.controls['complainText'].enable();
      document.getElementById("flag_textArea").focus();
    }
  }

  onSubmitReport() {
    const reportData = {
      ...this.data,
      type:this.currentItem,
      complainText:this.flagForm.value.complainText
    };
    this.spinner.show();
    this.chatService.blockUser(reportData).subscribe((res:any)=>{
      this.spinner.hide();
      this.closeDialog({action:false,res:res,type:this.currentItem});
    },
    (e:any)=>{
      this.spinner.hide();
      console.log('flag-message-bookComponent -> onSubmitReport :: ', e);
    });
  }
}
