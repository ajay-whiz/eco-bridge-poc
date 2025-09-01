import { Component, OnDestroy, OnInit, Input } from "@angular/core";
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from "@angular/forms";
import { Store } from "@ngrx/store";
import { BsModalRef } from "ngx-bootstrap/modal";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import * as _ from "lodash";
import * as op from "object-path";
// import {LocalStorage} from '../../../_services/local-storage/local-storage.service';
import { MediaBookService } from "../../../_services/media-book/media-book.service";
import { AppState } from "../../../app.state";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { NgxSpinnerService } from "ngx-spinner";
// import { Input } from 'hammerjs';

@Component({
  selector: "app-link-to-media-book",
  templateUrl: "./link-to-media-book.component.html",
  styleUrls: ["./link-to-media-book.component.scss"],
  standalone:false
})
export class LinkToMediaBookComponent implements OnInit, OnDestroy {
  @Input() data;
  public linkToMediabookForm: UntypedFormGroup;
  public onClose: Subject<any> = new Subject<any>();
  public mediaBookList: any[] = [];
  public destroy$: any = new Subject<any>();
  public currentUser: any;
  public submitted: any = false;
  public mediaBookId: any = false;
  public mbItemId: any = false;
  modal = false;
  public vanityLinkText = "";
  public enableMedia: boolean = true;
  mediabook = null;
  public selectedMediaBookDetail: any;

  constructor(
    private formBuilder: UntypedFormBuilder,
    public bsModalRef: BsModalRef,
    private store: Store<AppState>,
    private mediaBookService: MediaBookService,
    private mediaBookItemsService: MediaBookItemsService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit() {
    this.spinner.show();
    this.createForm();
    this.getLoginUser();
    this.getMediaBooks();
    // if (this.enableMedia) {
    //   this.mb.controls.name.disable();
    // }
    if (this.data) {
      this.vanityLinkText = this.data.link.name;
    }
  }

  doneButton() {
    if (this.vanityLinkText == "") {
      this.submitted = true;
    } else {
      this.submitted = true;
      this.modal = true;
      if (this.data) {
        const editedData = JSON.parse(localStorage.getItem("isEdit"));
        if (editedData) {
          if (!editedData.includes(this.data._id)) {
            const editKey = "isEdit";
            editedData.push(this.data._id);
            localStorage.removeItem(editKey);
            localStorage.setItem(editKey, JSON.stringify(editedData));
          }
        } else {
          const editKey = "isEdit";
          let editedItem = [];
          editedItem.push(this.data._id);
          localStorage.setItem(editKey, JSON.stringify(editedItem));
        }
        // localStorage.setItem(editKey, JSON.stringify(editedItem));
      }
    }
  }

  createForm() {
    this.linkToMediabookForm = this.formBuilder.group({
      mediabookId: new UntypedFormGroup({
        _id: new UntypedFormControl([""]),
        name: new UntypedFormControl([""]),
      }),
      name: [""],
      vanityLink: ["", []]
    });
  }

  getLoginUser() {
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }

  onSelectMb(event: any): void {
    if (event && event._id) {
      this.linkToMediabookForm.patchValue({
        mediabookId: { _id: event._id, name: event.name },
      });
    }
  }

  async getMediaBooks() {
    try {
      const resp: any = await this.mediaBookService.getMediaBookList(undefined, undefined, true);
      this.mediaBookList = resp.data
        .map((o: any) => {
          o.shared = o.created_by._id !== this.currentUser._id;
          o.sharingAccess = o.sharing.find(
            (s: any) => s.user && s.user._id === this.currentUser._id
          );
          return o;
        })
        .filter((o) => {
          if (o.shared) {
            return o.shared && o.private && o.sharingAccess.access;
          } else {
            return o.name !== "Uploaded Items" && o._id !== this.mediaBookId;
          }
        });
        this.mediaBookItemsService.selectedMediaBookData.subscribe(value => {
          if (value) {
            if(!Array.isArray(value)){
              if(value.link) {
              this.selectedMediaBookDetail = [value];
              this.vanityLinkText = this.selectedMediaBookDetail[0].link ? this.selectedMediaBookDetail[0].link.name : '';
              }
            } else {  
             const val = value.find(item => item._id == this.data._id);
             this.selectedMediaBookDetail = [val];
             this.vanityLinkText = this.selectedMediaBookDetail[0].link ? this.selectedMediaBookDetail[0].link.name : '';
            }
            if (this.mediaBookList && this.selectedMediaBookDetail?.[0]?.link) {
              var tempData = this.mediaBookList.find(x => x._id == (this.selectedMediaBookDetail[0].link.mediabook?._id || this.selectedMediaBookDetail[0].link.mediabook));
              this.linkToMediabookForm.patchValue({
                mediabookId: { _id: tempData._id, name: tempData.name },
                name: tempData.name,
              });
            }
          }
        });
        var tempObj = this.mediaBookList.filter(x => x.private == false);
        this.mediaBookList = tempObj;
        // setTimeout(() => {
          this.spinner.hide();  
        // }, 800);
    } catch (e) {
      this.spinner.hide();
    }
  }

  get f() {
    return this.linkToMediabookForm.controls;
  }

  get mb(): any {
    return this.linkToMediabookForm.get("mediabookId") as any;
  }

  enableMediabook(value) {
    if (value == true) {
      this.enableMedia = false;
      this.mb.controls.name.enable();
    } else {
      this.enableMedia = true;
      this.mb.controls.name.disable();
    }
  }

  async onSubmit() {
    if (!this.submitted) {
      this.submitted = true;
    }

    // stop here if form is invalid
    if (this.linkToMediabookForm.invalid) {
      return;
    }

    const fd: any = this.linkToMediabookForm.getRawValue();
    const payload: any = {};
    payload.mediabookId = op.get(fd, "mediabookId._id");
    // payload.name = op.get(fd, 'name');
    payload.name = this.vanityLinkText;
    console.log(payload);
    const mediaBookId = typeof this.mediaBookId == 'string' ? this.mediaBookId : this.mediaBookId._id;
    console.log(mediaBookId, 'mediaBookId vanity')
    if (payload.mediabookId && payload.name) {
      await this.mediaBookItemsService.linkToMediaBook(
        mediaBookId,
        this.mbItemId,
        payload
      );
      this.onClose.next(true);
      this.bsModalRef.hide();
      this.mediaBookService.editVAnityLinkPopupClosed.next(true);
      this.ngOnInit();
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
