import { MediaBookService } from './../../_services/media-book/media-book.service';
import { Component, OnInit } from "@angular/core";
import { MatDialogRef, MatDialogModule } from "@angular/material/dialog";
import { Store } from "@ngrx/store";
import { AppState } from "../../app.state";
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import * as _ from "lodash";

@Component({
  selector: "app-uploading-imges",
  templateUrl: "./uploading-imges.component.html",
  styleUrls: ["./uploading-imges.component.scss"],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatCheckboxModule, FormsModule]
})
export class UploadingImgesComponent implements OnInit {
  public doNotShowAgainCheck: boolean = false;
  public currentUser: any;

  constructor(
    private dialogRef: MatDialogRef<UploadingImgesComponent>,
    private mediaBookService: MediaBookService,
    private store: Store<AppState>
  ) {
    this.getLoginUser();
  }

  ngOnInit() {}

  getLoginUser() {
    this.store.select("loginUser").subscribe((res: any) => {
      this.currentUser =
        _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
    });
  }

  closeDialog(flag: any) {
    if (flag == "cancel") {
      this.dialogRef.close(false);
    } else if(flag == 'done'){
      if (this.doNotShowAgainCheck) {
        const formData = {
          is_upload_dialog: 1,
        };
        this.mediaBookService.uploadingImgDialog(formData);
        this.dialogRef.close({ doNotShowAgainCheck: this.doNotShowAgainCheck });
      } else {
        this.dialogRef.close({ doNotShowAgainCheck: this.doNotShowAgainCheck });
      }
    }
  }
}
