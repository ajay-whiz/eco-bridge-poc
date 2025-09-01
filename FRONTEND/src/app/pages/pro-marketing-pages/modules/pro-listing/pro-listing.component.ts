import {Component, Input, OnInit} from '@angular/core';
import { AlertDialogService } from '../../../../modal/alert/alert-dialog.service';
import { IncompleteRegistrationDialogService } from '../../../../modal/incomplete-registration/incomplete-registration-dialog.service';

@Component({
  selector: 'app-pro-listing',
  templateUrl: './pro-listing.component.html',
  styleUrls: ['./pro-listing.component.scss'],
  standalone:false
})
export class ProListingComponent implements OnInit {

  @Input() list;
  @Input() public business;
  @Input() public currentUser;
  public isLoggedIn = true;

  constructor(private alertDialog: AlertDialogService) {
  }


  ngOnInit() {
    if (this.currentUser == null) {
      this.isLoggedIn = false;
    }
    if (this.currentUser && this.business && !this.business.is_complete) {
      this.alertDialog.openRegistrationReminderModal('','400px');
    }
  }

  doOpenResumeRegistration(){
    this.alertDialog.ResumeRegistrationModalComponent(
      "Please complete  registration so you can use all our features.",
      "",
      "500px",
      "Resume Registration"
    );
  }

  close() {
    this.isLoggedIn = (true);
  }
}
