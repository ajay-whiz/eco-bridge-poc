import { take } from 'rxjs/operators';
import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  HostListener,
  Inject,
  PLATFORM_ID,
} from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { UntypedFormBuilder, UntypedFormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { takeUntil } from "rxjs/operators";
import * as op from "object-path";
import * as _ from "lodash";
// import { MatDialog } from "@angular/material";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { UploadImageService } from "../../../_services/upload-image/upload-image.service";
import { PRO_USER_ROLES, SpaceValidator } from "../../../constant";
import { AppState } from "../../../app.state";
import { Subject } from "rxjs";
import { GetMediaBookItemListAction, UploadNewImageMBAction } from "../../../store/actions/media-book-action";
import { AlertDialogService } from "../../../modal/alert/alert-dialog.service";
import {
  MatDialog,
} from "@angular/material/dialog";
import { Location } from "@angular/common";
import { MediaBookService } from "../../../_services/media-book/media-book.service";

declare var $: any
@Component({
  selector: "app-upload-mb-items",
  templateUrl: "./upload-mb-items.component.html",
  styleUrls: ["./upload-mb-items.component.scss"],
  standalone:false
})
export class UploadMbItemsComponent implements OnInit, OnDestroy {
  @HostListener('window:beforeunload',['$event'])
  showMessage($event) {
     $event.returnValue = 'Your data will be lost!';
  }

  @ViewChild('fileAuto') fileAuto: ElementRef;

  public uploadMbItemsForm: UntypedFormGroup;
  public mediaBookId: any;
  public selectedImg: any = -1;
  public progress: any = 0;
  public user: any;
  public isValidLimit: boolean = true;
  public isValidMedia: boolean = true;
  public destroy$: any = new Subject<any>();
  public proUserRoles: any = PRO_USER_ROLES;
  public pageNo: any = 1;
  public imageFile: any = [];
  public progressValue: any;
  public fileStatuses: any = [];
  public timeLeftMessage: string = "Uploads in progress. Please wait.";
  public doneBtnEnable: boolean = false;
  public doneBtnDisabled: boolean = true;
  public processCanceled: boolean = false;
  public diableUpload: boolean = true;
  modalCollapse = false;
  public uploadedMediabookItems: any = [];
  public invalidImageRatio: boolean;
  public imageId: any;
  public mediaBookObj: any;
  public numberOfCharacters = 0;
  public maxNumberOfCharacters = 3000;
  allowedImageExtensions: string[] = ['image/png', 'image/jpg']
  totoalUploadingFileCount: number = 0
  public loading:boolean = false;
  public imageUploadProgress = 0;
  public previousSelectedImg: any = 0;
  public uploadFiles: boolean = false;

  constructor(
    // public dialogRef: MatDialogRef<UploadMbItemsComponent>,
    private store: Store<AppState>,
    private dialog: MatDialog,
    private router: Router,
    public alertDialog: AlertDialogService,
    private formBuilder: UntypedFormBuilder,
    private activatedRoute: ActivatedRoute,
    private uploadImageService: UploadImageService,
    private mediaBookItemsService: MediaBookItemsService,
    private mediaBookService: MediaBookService,
    public location: Location,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.activatedRoute.params.subscribe(async (params) => {
      this.mediaBookId = params['id'];
      this.imageId = params['imageId'];
    });
  }

  async ngOnInit() {
    this.loading = true;
    this.createForm();
    this.getUserByUserName();
    await this.getMediaBookItems();
    await this.getMediaBook();
    const limit: any = await this.uploadImageService.getUserMBLimit();
    const dailyLimit = limit.data.limit;
    const uploadedToday = limit.data.uploadCount;
    if (!(dailyLimit > uploadedToday) && this.user.role.includes('pro')) {
      this.diableUpload = false;
      this.alertDialog.alert(
        `You have exceeded your disk quota. <br> You can upgrade your account to add more space, or you can delete images to free up space in your account.`,
        '', '460px','Warning: Disk quota exceeded', '', true
      );
    } else {
      this.activatedRoute.queryParams.subscribe( (params:any) => {
        if(params.type == 'uploadFiles') {
          console.log('102')
          this.uploadFiles = true;
          // this.getUploadImage();
        } else {
          this.uploadFiles = false;
        }
      })
    }

    this.loading = false;

    this.store
    .select("mediaBook").pipe(take(1)).subscribe((res: any) => {
      if(res.uploadNewImage){
        this.setUploadImageData(res.uploadNewImage);
      }
    })

    // document.getElementById("getUploadImageFile")!.addEventListener('click', this.handleFileInputClick)
    // setTimeout(() => {
    //   const file = this.fileAuto.nativeElement;
    //   file.addEventListener('click', this.handleFileInputClick);
    //   file.value = null;
    //   file.click();
    //   $('input[type="file"]').click();
    // }, 1000);

  }

  // handleFileInputClick(event: MouseEvent) {

  //   console.log('event call')
  //   event.stopPropagation();
  // }

  async getMediaBook() {
    try {
      await this.mediaBookService.getMediaBook(this.mediaBookId);
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBook", e);
    }

    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        console.log(res, 'getMediaBook called')
        if (res && res.item && res.item.data) {
          this.mediaBookObj = res.item.data;
        }
      });
  }
  // callAPI() {

  //   dialogRef.afterClosed().subscribe((result) => {
  //     // Note: If the user clicks outside the dialog or presses the escape key, there'll be no result
  //     if (result !== undefined) {
  //       if (result === "yes") {
  //         // : Replace the following line with your code.
  //       } else if (result === "no") {
  //         // : Replace the following line with your code.
  //       }
  //     }
  //   });
  // }

  private getUserByUserName() {
    this.store
      .select("user")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.user && res.user.data) {
          this.user = res.user.data;
        }
      });
  }

  async getMediaBookItems() {
    try {
      const qp: any = { type: "IMG,XP", stagingonly: window.location.pathname.includes('/edit') || window.location.pathname.includes('/staging_edit') ? 0 : 1 };
      await this.mediaBookItemsService.getMediaBookItemList(
        this.mediaBookId,
        qp,
        this.pageNo,
        true
      );
    } catch (e) {
      console.error("MediaBookItemsComponent -> getMediaBookItems", e);
    }
    this.store
      .select("mediaBook")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        // shared MB can edit changes by nishant on 16/09/2022.EWO-1506 && clicking on image in private/public Mediabook issue resolve by nishant on 29/10/2022.EWO-2838 && Duplicate images are added to Staging Status resolved by nishant on 11/7/2022.EWO-2905
        var mediaBookItems: any = op.get(res, "mediaBookItemList");
        if(window.location.pathname.includes('/upload') && (window.location.pathname.includes('/edit') || window.location.pathname.includes('/staging_edit'))){ 
          if (window.location.pathname.includes('/edit')) {
            mediaBookItems = mediaBookItems.filter((x) => (x.createdByEmail == (x.author ? x.author.email : null) && x._id == this.imageId) || x.createdByEmail !== (x.author ? x.author.email : null) && x._id == this.imageId)
          }
          if (window.location.pathname.includes('/staging_edit')) {
            mediaBookItems = mediaBookItems.filter((x) => (x.createdByEmail == (x.author ? x.author.email : null) && x._id == this.imageId) || x.createdByEmail !== (x.author ? x.author.email : null) && x._id == this.imageId)
          }
          if (mediaBookItems) {
            this.updateMBItemForm(mediaBookItems);
          }
        }else{
          if (mediaBookItems && this.mbItems.value.length > 0) {
            if(!this.doneBtnDisabled ){
              this.updateMBItemForm(mediaBookItems);
            }
          }
        }
      });
  }


  async updateMBItemForm(mediaBookItems) {
    // Clear form array
    for (let i = this.mbItems.length - 1; i >= 0; i--) {
      this.mbItems.removeAt(i);
    }
    if (mediaBookItems.length) {
      const mbItems = await Promise.all(
        _.map(mediaBookItems, async (o) => {
          return await this.createMbItem(o);
        })
      );
      for (const mbItem of mbItems) {
        this.mbItems.push(mbItem);
      }
    }
    if (this.mbItems.value.length) {
      if(this.previousSelectedImg > 0){
        this.selectedImg = this.previousSelectedImg;
      } else {
        this.selectedImg = 0;
      }
      this.mbItems.markAsPristine();
    }
    const limit: any = await this.uploadImageService.getUserMBLimit();
    const dailyLimit = limit.data.limit;
    const uploadedToday = limit.data.uploadCount;
    if (!(dailyLimit > uploadedToday)) {
      this.diableUpload = false;
    }
    this.doneBtnDisabled = false;
  }

  private async createMbItem(mbItem?: any, file?: any) {
    const newMbItem: any = {};
    newMbItem._id = op.get(mbItem, "_id", Date.now());
    newMbItem.active = op.get(mbItem, "active", true);
    newMbItem.type = op.get(mbItem, "type", "IMG");
    newMbItem.desc = op.get(mbItem, "desc", "");
    newMbItem.uploaded = op.get(mbItem, "uploaded", false);
    newMbItem.seq = op.get(mbItem, "seq", 0);
    newMbItem.shares = op.get(mbItem, "shares", []);
    newMbItem.ref_id = op.get(mbItem, "ref_id", "");
    newMbItem.created_by = op.get(mbItem, "created_by", "");
    newMbItem.mediabook = op.get(mbItem, "mediabook", "");
    newMbItem.sharing = op.get(mbItem, "sharing", []);
    newMbItem.tags = op.get(mbItem, "tags", "");
    newMbItem.created = op.get(mbItem, "created", Date.now());
    newMbItem.updated = op.get(mbItem, "updated", Date.now());
    // newMbItem.loader = false;
    newMbItem.loader = op.get(mbItem, "loader", false);

    newMbItem.subject = [
      op.get(mbItem, "subject", ""),
      [Validators.required, SpaceValidator.cannotContainSpace],
    ];
    newMbItem.description = [op.get(mbItem, "desc", "")];
    // upload img description issue resolve by nishant on 14/09/2022.EWO-2682
    this.mbItems.description = op.get(mbItem, "desc", "")
    this.numberOfCharacters = this.mbItems.description.length

    newMbItem.tags = [op.get(mbItem, "tags", "")];
    if (file) {
      newMbItem.file = file;
      newMbItem.image_url = await this.toBase64(file);
    } else {
      newMbItem.image_url = op.get(mbItem, "image_url", null);
    }
    return this.formBuilder.group(newMbItem);
  }
  // upload img description issue resolve by nishant on 14/09/2022.EWO-2682
  onKeyUp(event: any): void {
    this.numberOfCharacters = event.target.value.length;

    if (this.numberOfCharacters > this.maxNumberOfCharacters) {
      event.target.value = event.target.value.slice(0, this.maxNumberOfCharacters);
      this.numberOfCharacters = this.maxNumberOfCharacters;
    }
  }
  // upload img description issue resolve by nishant on 14/09/2022.EWO-2682
  public move(n: any) {
    // this.updateMediaBookItem();
    this.slideImage((this.selectedImg += n));
    const desc = this.mbItems.at(this.selectedImg).value.description.length
    if (n == 1 && desc) {
      this.numberOfCharacters = desc
    } else if (n == -1) {
      this.numberOfCharacters = desc
    } else {
      this.numberOfCharacters = 0
    }
  }

  public slideImage(n) {
    const mbItems: any = this.mbItems.value;
    const mbiLen: any = mbItems.length - 1;
    if (n > mbiLen) {
      this.selectedImg = 0;
    }
    if (n < 0) {
      this.selectedImg = mbiLen;
    }
  }

  public async goBack() {
    // image remove on cancel issue resolve by nishant on 13/12/2022.EWO-3093
    this.uploadMbItemsForm.invalid ? this.removeMultipleMbItem() : this.location.back();
    // const uploadedMediabookItems: any = [];
    // for (let item in this.fileStatuses) {
    //   uploadedMediabookItems.push(item);
    // }

    // for (let item of this.mbItems.value) {
    //   let file = item.file.name;
    //   uploadedMediabookItems.map((o) => {
    //     if (o === file) {
    //       item.uploaded = true;
    //     }
    //   });
    // }

    // let currentUrl = this.router.url;
    // this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    // this.router.onSameUrlNavigation = "reload";
    // this.router.navigate([currentUrl]);

    // this.progress = false;
    //this.processCanceled = true;
    // this.updateMBItemForm([]);
  }

  public goToManageMBSequence() {
    const URL_PREFIX =
      PRO_USER_ROLES.indexOf(this.user.role) > -1
        ? "/pro/manage-media/"
        : "/user/";
    this.router.navigate([
      `${URL_PREFIX}${this.user.username}/mediabooks/${this.mediaBookId}/items`,
    ]);
  }

  public createForm() {
    this.uploadMbItemsForm = this.formBuilder.group({
      mbItems: this.formBuilder.array([]),
    });
  }

  get mbItems(): any {
    return this.uploadMbItemsForm.get("mbItems") as any;
  }

  public getUploadImage() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    if (document.getElementById("getUploadImageFile")) {
      document.getElementById("getUploadImageFile").click();
    }
  }

  public getUploadingImage() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    if (document.getElementById("getUploadingImageFile")) {
      document.getElementById("getUploadingImageFile").click();
    }
  }

  public toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  }

  public async fileChange(event) {
    // const dialogRef = this.dialog.open(this.callAPIDialog, {
    //   width: "618px",
    //   height: "494px",
    // });
    this.modalCollapse = true;

    // let dialogRef = this.dialog.open(this.callAPIDialog);
    try {
      const files: any = event.target.files;
      if (files[0].type != 'image/png' && files[0].type != 'image/jpg' && files[0].type != 'image/jpeg' && files[0].type != 'image/webp' && files[0].type != 'image/gif') {
        this.alertDialog.alert("Only JPEG, PNG, GIF, WEBP files can be uploaded. Image size: 20KB to 10MB", ' ', '480px', "File type error");
      }
      this.invalidImageRatio = false;

      const limit: any = await this.uploadImageService.getUserMBLimit();
      const dailyLimit = limit.data.limit;
      const uploadedToday = limit.data.uploadCount;
      if (dailyLimit > uploadedToday) {
        const fSize: any = this.getFileSize(files);
        if (((fSize.fSExt === "KB" && fSize.size >= 20) ||
        (fSize.fSExt === "MB" && fSize.size <= 10))) {
          if (files) {
            if (
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "png" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "jpg" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "jpeg" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "webp" ||
              files[0].name.split(".")[files[0].name.split(".").length - 1] ==
              "gif"
            ) {
              this.isValidMedia = true;
              const mbItems = await Promise.all(
                _.map(_.values(files), async (file, i) => {
                  return await this.createMbItem({}, file);
                })
              );
              for (const mbItem of mbItems) {
                const loader:any = mbItem['controls']['loader'];
                loader.value = true
                mbItem['controls']['loader'] = loader;
                this.mbItems.push(mbItem);
              }
              await this.recursiveMBItems();
            } else {
              this.isValidMedia = false;
            }
          }
        } else{
          await this.alertDialog.alert('Images must be between 20KB and 10MB in size.<br/> Format: JPEG, PNG, GIF and WEBP.', "", "425px", 'Check file format & size');
        }
      } else {
        this.diableUpload = false;
        this.alertDialog.alert(
          `You have exceeded your disk quota. <br> You can upgrade your account to add more space, or you can delete images to free up space in your account.`,
          '', '460px','Warning: Disk quota exceeded', '', true
        );
        // this.isValidMedia=false;
        // this.isValidLimit=false
        // this.timeLeftMessage="Daily Upload limit reached";
      }
    } catch (e) {
      console.error("UploadMbItemsComponent -> fileChange ::: ", e);
    }
  }
  async getHeightWidth(file) {
    return new Promise((resolve) => {
      const HeightWidth = {
        height: 0,
        width: 0,
      };
      let _URL = window.URL;
      let img;
      if (file) {
        img = new Image();
        var objectUrl = _URL.createObjectURL(file);
        img.onload = function () {
          HeightWidth.height = this.height;
          HeightWidth.width = this.width;
          let resultFlag = false;
          if (HeightWidth.height === HeightWidth.width) {
            resultFlag = true;
          } else if (
            Number(Number(HeightWidth.height / HeightWidth.width).toFixed(2)) >= 0.5
          ) {
            resultFlag = true;
          }
          resolve(resultFlag);
        };
        img.src = objectUrl;
      }
    });
  }
  public async fileupdate(updatefiles) {
    // const dialogRef = this.dialog.open(this.callAPIDialog, {
    //   width: "618px",
    //   height: "494px",
    // });

    this.modalCollapse = true;

    // let dialogRef = this.dialog.open(this.callAPIDialog);
    try {
      const files: any = updatefiles;
      if (files) {
        const mbItems = await Promise.all(
          _.map(_.values(files), async (file, i) => {
            return await this.createMbItem({}, file);
          })
        );
        for (const mbItem of mbItems) {
          this.mbItems.push(mbItem);
        }
      }
      await this.recursiveMBItems();
    } catch (e) {
      console.error("UploadMbItemsComponent -> fileUpdate ::: ", e);
    }
  }

  async removeMultipleMbItem() {
    if (window.location.pathname.includes('/edit')) {
      this.location.back();
    } else {
      try {
        const mbItemIDs: any = _.map(this.mbItems.value, (o: any) => {
          const VALID: any = new Date(o._id).getTime() > 0;
          return !VALID ? o._id : "";
        }).filter((o: any) => o);
        if (mbItemIDs.length) {
          await this.mediaBookItemsService.deleteMediaBookItem(
            this.mediaBookId,
            mbItemIDs.join()
          );
          this.goBack();
        } else {
          this.location.back();
        }
      } catch (e) {
        console.error("UploadMbItemsComponent -> removeMultipleMbItem ::: ", e);
      }
    }
  }

  async removeMbItem(intIndex, itemID) {
    const VALID: any = new Date(itemID).getTime() > 0;
    if (!VALID) {
      await this.mediaBookItemsService.deleteMediaBookItem(
        this.mediaBookId,
        itemID
      );
    }
    this.mbItems.removeAt(intIndex);
    if (!this.mbItems.value.length) {
      this.selectedImg = -1;
    }
  }

  async updateMediaBookItem() {
    try {
      if (this.mbItems) {
        const mbItem: any = this.mbItems.at(this.selectedImg).value;
        const body: any = {};
        body.subject = mbItem.subject;
        body.desc = mbItem.description;
        body.tags = mbItem.tags;
        body.mbStatus = this.mediaBookObj.private ? 'Private' : 'Public' ;
        return await this.mediaBookItemsService.updateMediaBookItem(
          this.mediaBookId,
          mbItem._id,
          body
        );
      }
    } catch (e) {
      console.error("UploadMbItemsComponent -> updateMediaBookItem ::: ", e);
    }
  }

  async updateAllMediaBookItem(){
    try {
      if(this.uploadFiles){
        console.log('MB created');
        for (let i = 0; i < this.mbItems.length; i++) {
          const mbItem = this.mbItems.at(i).value;
          const body: any = {};
          console.log(this.mbItems.at(i).value, 'catch');
          body.subject = mbItem.subject;
          body.desc = mbItem.description;
          body.tags = mbItem.tags;
          body.image_url = mbItem.image_url;
          body.ref_id = mbItem.ref_id;
          body.type = 'XP';
          body.notes = '';
          body.mbStatus = this.mediaBookObj.private ? 'Private' : 'Public';
          await this.mediaBookItemsService.createMediaBookItem(
            this.mediaBookId,
            body
          );
        }
      } else {
        console.log('MB Updated');
        if(this.mbItems) {
          for( let i = 0; i < this.mbItems.length; i++) {
            const mbItem = this.mbItems.at(i).value;
            const body: any = {};
           body.subject = mbItem.subject;
           body.desc = mbItem.description;
           body.tags = mbItem.tags;
           body.mbStatus = this.mediaBookObj.private ? 'Private' : 'Public' ;
          await this.mediaBookItemsService.updateMediaBookItem(
          this.mediaBookId,
          mbItem._id,
          body
          );
          }
        }
      }
    } catch (e) {
      console.error("UploadMbItemsComponent => updateAllMediaBookItem :::", e);
    }
  }

  async createMediaBookItem(img: any) {
    try {
      const body: any = {};
      body.notes = "";
      body.subject = img.subject;
      body.desc = img.description;
      body.image_url = img.url;
      body.type = "XP";
      body.ref_id = img.image_id;
      return await this.mediaBookItemsService.createMediaBookItem(
        this.mediaBookId,
        body
      );
    } catch (e) {
      console.error("UploadMbItemsComponent -> createMediaBookItem ::: ", e);
    }
  }

  async uploadMediaBookImage(file: any) {
    const current: any = new Date();
    const timestamp: any = current.getTime();
    const fd = new FormData();
    const fileName = file.name.split(".")[0];
    const ext = file.name.split(".")[1];
    const filename = `${fileName}_${timestamp}.${ext}`;
    fd.append(`filename[${file.name}]`, filename);
    this.imageFile = filename;
    fd.append("file[]", file);

    return await this.uploadImageService.uploadMediaBookImage(fd);
  }
  async recursiveMBItems() {
    let intIndex: any = 0;
    const mbItems: any = this.mbItems.value;
    const mbiLen: any = mbItems.length - 1;
    const singleImgProgress: any = {};
    this.totoalUploadingFileCount = 0
    for (let index = 0; index < mbItems.length; index++) {
      const element = mbItems[index];
      if(element.file){
        this.totoalUploadingFileCount = this.totoalUploadingFileCount + 1
      }
    }
    this.selectedImg = this.selectedImg === -1 ? 0 : this.selectedImg;
    this.uploadImageService.progress.subscribe((value) => {
      singleImgProgress[intIndex] = value;
      this.progressValue = singleImgProgress;

      this.progress = _.sum(Object.values(singleImgProgress));
    });
    // this.uploadImageService.imageUploadProgress.subscribe((value) => {
    //   this.imageUploadProgress = value;
    // })
    const createMBItems = async () => {
      try {
        const file: any = op.get(mbItems[intIndex], "file");
        this.doneBtnDisabled = true;
        if (file) {
          this.uploadImageService.imageUploadProgress.subscribe((value) => {
            this.imageUploadProgress = value;
         })
          this.fileStatuses[file.name] = 1; //Uploading
          this.doneBtnDisabled = true;
          if (mbiLen - intIndex == 4) {
            this.timeLeftMessage = "Uploads in progress. Please wait.";
          } else if (mbiLen - intIndex == 1 || mbiLen - intIndex == 0) {
            this.timeLeftMessage = "Nearly done";
          }
          const imgRes: any = await this.uploadMediaBookImage(file);
          const status: any = op.get(imgRes, "status");
          if (status === "success") {
            const files: any = op.get(imgRes, "files");
            // EWO-4166 remove
            // if(this.mbItems.at(intIndex).value.subject != ''){
            //   const res: any = await this.createMediaBookItem(op.get(files, "0"));
            //   if (op.get(res, "status") === "success") {
            //     res.data.loader = false;
            //     this.mbItems.at(intIndex).patchValue(op.get(res, "data"));
            //     this.fileStatuses[file.name] = 2; //Uploaded
            //     this.doneBtnDisabled = false;
            //   }
            // } else {
              this.mbItems.at(intIndex).patchValue({loader: false, ref_id: files[0].image_id , image_url: files[0].url});
              console.log(this.mbItems.at(intIndex).value);
              this.fileStatuses[file.name] = 2;
              this.doneBtnDisabled = false;
            // }
          }
        }
      } catch (e) {
        console.error("UploadMbItemsComponent -> recursiveMBItems ::: ", e);
      }
      if (intIndex < mbiLen && !this.processCanceled) {
        intIndex++;
        this.doneBtnDisabled = true;
        await createMBItems();
        this.previousSelectedImg = this.selectedImg;
      } else {
        this.doneBtnEnable = true;
        this.doneBtnDisabled = false;
      }
    };
    this.doneBtnEnable = false;
    this.doneBtnDisabled = true;
    await createMBItems();
    this.selectedImg = this.selectedImg;
    this.doneBtnDisabled = false;

    this.progress = 0;
    // this.selectedImg = this.selectedImg === -1 ? 0 : this.selectedImg;

    if(!this.uploadFiles){
    this.store.dispatch(
      new GetMediaBookItemListAction({
        data: op.get(this.mbItems, "value", []),
        resetState: true,
      })
    );
   }

  }
  // shared MB can edit changes by nishant on 16/09/2022.EWO-1560
  async onSubmit() {
    // await this.updateMediaBookItem();
    // this.updateMediaBookItem();
    this.loading = true;
    await this.updateAllMediaBookItem();
    this.goToManageMBSequence();
    // this.loading = false;

  }

  getFileSize(files: any): any {
    let size = files[0].size;
    const fSExt: any = new Array("Bytes", "KB", "MB", "GB");
    let i = 0;
    while (size > 900) {
      size /= 1024;
      i++;
    }
    return { size: Math.round(Math.round(size * 100) / 100), fSExt: fSExt[i] };
  }

  async setUploadImageData(files: any){
      // const dialogRef = this.dialog.open(this.callAPIDialog, {
      //   width: "618px",
      //   height: "494px",
      // });
  
      if(files){
        this.modalCollapse = true;
        this.isValidMedia = true;
        const mbItems = await Promise.all(
          _.map(_.values(files), async (file, i) => {
            return await this.createMbItem({}, file);
          })
        );
        for (const mbItem of mbItems) {
          this.mbItems.push(mbItem);
        }
        await this.recursiveMBItems();
      }
  }

  ngOnDestroy() {
    this.store.dispatch(new UploadNewImageMBAction(undefined));
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
