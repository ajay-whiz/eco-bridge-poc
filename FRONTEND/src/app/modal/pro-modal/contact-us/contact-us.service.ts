import {Injectable} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {BsModalRef, BsModalService} from 'ngx-bootstrap/modal';

import {ContactUsComponent} from './contact-us.component';

@Injectable({
  providedIn: 'root'
})
export class ContactUsService {

  private bsModalRef: BsModalRef;

  constructor(public dialog: MatDialog, private modalService: BsModalService) {
  }

  openContactUsModal(user:any, width:any = '616px') {
    user.currDate =new Date();
    const initialState = {user, width}

    // this.bsModalRef = this.modalService.show(ContactUsComponent, {class: 'contact-us-modal'});
    this.bsModalRef = this.modalService.show(ContactUsComponent, {initialState});
  }

}
