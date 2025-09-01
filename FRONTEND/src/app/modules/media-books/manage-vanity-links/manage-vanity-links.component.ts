import { AlertDialogService } from './../../../modal/alert/alert-dialog.service';
import { PRO_USER_ROLES } from './../../../constant/index';
import { Component, OnInit, ViewChild, TemplateRef, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { LinkToMediaBookComponent } from "../link-to-media-book/link-to-media-book.component";
import { MediaBookService } from "../../../_services/media-book/media-book.service";
import { LinkToMediabookService } from "../link-to-media-book/link-to-mediabook.service";
import { MediaBookItemsService } from "../../../_services/media-book-items/media-book-items.service";
import { NgxSpinnerService } from "ngx-spinner";
import { Router } from "@angular/router";

@Component({
  selector: "app-manage-vanity-links",
  templateUrl: "./manage-vanity-links.component.html",
  styleUrls: ["./manage-vanity-links.component.scss"],
  standalone:false
})
export class ManageVanityLinksComponent implements OnInit {
  public dialogVanityLinkRef: MatDialogRef<LinkToMediaBookComponent>;
  linksData: any = [];
  @ViewChild("delete", { static: true }) delete: TemplateRef<any>;
  mediabookId: any;
  showVanityData= false;
  itemId: any;
  public proUserRoles: any = PRO_USER_ROLES;
  public currentUser: any;

  constructor(
    private dialogRef: MatDialogRef<ManageVanityLinksComponent>,
    public dialog: MatDialog,
    private mediaBookService: MediaBookService,
    private linkToMediaBookService: LinkToMediabookService,
    private mediaBookItemsService: MediaBookItemsService,
    private spinner: NgxSpinnerService,
    private router: Router,
    private alertDialogService: AlertDialogService,    
    @Inject(MAT_DIALOG_DATA) public data
  ) {
    this.currentUser = data.currentUser
  }

  ngOnInit() {
    this.getManagevanityLinks();
  }

  async getManagevanityLinks() {
    this.spinner.show();
    try {
      const response: any = await this.mediaBookService.getManageVanityLinks();
      this.spinner.hide();
      this.showVanityData = true;
      if (response.status == "success" && response.data.length > 0) {
        this.linksData = response.data;
        const editedData = this.data.mediaBookID;
        // this.linksData = this.linksData.filter((item: any) => item?.link?.mediabook?.active);
        this.linksData.forEach((element) => {
          if (editedData.includes(element._id)) {
            element["isEdited"] = true;
          } else {
            element["isEdited"] = false;
          }
        });
        this.linksData = [...this.linksData];
        // this.isMixContent = response["mixContent"];
        // this.mediaBookCreatorId = response["mediabook"]["created_by"];
        
      }
    } catch (e) {
      console.error("ManageVanityLinksComponent -> getVanityLinks", e);
    }
  }

  openDialog(data) {
    this.mediaBookItemsService.getSelectedMediaBook(this.linksData);
    this.linkToMediaBookService
      .openLinkToMediabookModal(data.mediabook, data._id, data)
      .then((res) => {
        if (res) {
          // this.pageNo = 1;
          // this.getMediaBookItems();
        }
        // this.mediaBookItems.map((o: any) => {
        //   if (o.checked) {
        //     this.actions = this.actions.map((a) => {
        //       a.disabled = a.name === "Actions";
        //       return a;
        //     });
        //   }
        // });
      });
    this.linkToMediaBookService.dialog.closeAll();
    // this.dialogVanityLinkRef = this.dialog.open(LinkToMediaBookComponent, {
    //   width: "485px",
    //   height: "490px",
    //   disableClose: true,
    // });

    if(this.dialogVanityLinkRef){
    this.dialogVanityLinkRef.afterClosed().subscribe((result) => {
      console.log(`Dialog result: ${result}`);
    });
  }
  }
  openDialogs(mediabookID, itemId): void {
    this.mediabookId = mediabookID;
    this.itemId = itemId;
    const dialogRef = this.dialog.open(this.delete, {
      width: "330px",
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log("The dialog was closed");
    });
  }

  close(event = 'cancel') {
    this.dialogRef.close(event);
  }

  async deleteVanityLink() {
    console.log(this.mediabookId, 'mediabookId')
    try {
      const response: any = await this.mediaBookService.deleteVanityLink(
        this.mediabookId?._id,
        this.itemId
      );
      if (response.status == "success") {
        this.dialog.closeAll();
        this.dialogRef.close('linkDeleted');
        // this.linksData = response.data;
        // this.isMixContent = response["mixContent"];
        // this.mediaBookCreatorId = response["mediabook"]["created_by"];
      }
    } catch (e) {
      console.error("ManageVanityLinksComponent -> getVanityLinks", e);
    }
  }

  navigateUrl(url: any, newPage: boolean = false){
    if(newPage){
       window.open(url, '_blank')
    } else {
      this.dialogRef.close();
      this.router.navigateByUrl(url);
    }
  }
  // navigateUrl((proUserRoles.indexOf(currentUser?.role) > -1 ? '/pro/manage-media/' : '/user/') + currentUser.username + '/mediabooks/' + item.link.mediabook._id + '/items', true) 

  checkDestinationMb(mbItem: any){
    console.log(mbItem, 'mbItem');
    if(!mbItem?.link?.mediabook?.active){
      this.mbIsDeleteed();
    } else if(mbItem?.link?.mediabook?.active && mbItem?.link?.mediabook?.private){
      this.mbIsprivate();
    } else {
      this.navigateUrl((this.proUserRoles.indexOf(this.currentUser?.role) > -1 ? '/pro/manage-media/' : '/user/') + this.currentUser.username + '/mediabooks/' + mbItem.link.mediabook._id + '/items', true)
    }

  }

  mbIsprivate(){
    this.alertDialogService.alert('Permission denied. Destination Mediabook is private.')
  }

  mbIsDeleteed(){
    this.alertDialogService.alert('Destination Mediabook does not exist.')
  }

  cancel() {
    this.dialog.closeAll();
  }
}
