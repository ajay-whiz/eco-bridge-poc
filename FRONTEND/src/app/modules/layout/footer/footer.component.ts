import { Component, HostListener, OnInit, Inject, PLATFORM_ID } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";

import { environment } from "../../../../environments/environment";
import { MainService } from "../../../_services/main.service";
import { Router } from "@angular/router";
import { ThirdPartyCookiesDialogService } from '../../../modal/third-party-cookies/third-party-cookies-dialog.service';

@Component({
  selector: "app-footer",
  templateUrl: "./footer.component.html",
  styleUrls: ["./footer.component.scss"],
  standalone:false
})
// @HostListener("window:scroll", [])
export class FooterComponent implements OnInit {
  public showFooter = false;
  public showFooterBtn = false;
  public showBtn: boolean = true;
  public WP_LINK = `${environment.WP_LINK}`;
  public year = new Date().getFullYear();
  currentYear: number = new Date().getFullYear(); // Define currentYear


  @HostListener("window:scroll", [])
  onScroll(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    if (window.scrollY >= 300) {
      this.showFooterBtn = true;
    } else {
      this.showFooterBtn = false;
      this.showFooter = false;
    }
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight) {
      this.showFooter = false;
      this.showFooterBtn = false;
    }
  }

  constructor(
    private _mainService: MainService, 
    public router: Router,
    public thirdPartyCookiesDialog: ThirdPartyCookiesDialogService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    this.checkMobileMenu();
  }

  // check mobile right is open or not
  checkMobileMenu() {
    this._mainService.isMobileMenuOpen.subscribe((data) => {
      if (data.mobileMenu) {
        this.showBtn = false;
      } else {
        this.showBtn = true;
      }
    });
  }

  gotoPage(navigationLink: any, newPage = false) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    if (newPage) {
      window.open(navigationLink, '_blank');
    } else {
      window.open(navigationLink, '_self');
    }
  }
}
