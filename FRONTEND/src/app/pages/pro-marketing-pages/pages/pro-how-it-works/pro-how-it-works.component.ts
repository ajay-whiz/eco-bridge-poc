import { Component, OnDestroy, OnInit } from "@angular/core";
import { Store } from "@ngrx/store";
import { DomSanitizer } from "@angular/platform-browser";
import { takeUntil } from "rxjs/operators";
import { Subject } from "rxjs";
import * as _ from "lodash";
import * as op from "object-path";

import { ConfigurationService } from "../../../../_services/configuration/configuration.service";
import { environment } from "../../../../../environments/environment";

@Component({
  selector: "app-pro-how-it-works",
  templateUrl: "./pro-how-it-works.component.html",
  styleUrls: ["./pro-how-it-works.component.scss"],
  standalone:false
})
export class ProHowItWorksComponent implements OnInit, OnDestroy {
  public WP_LINK = `${environment.WP_LINK}`;
  public WP_STORIES_LINK = `${environment.WP_STORIES_LINK}`;
  public currentUser: any;
  public destroy$: any = new Subject<any>();
  public business: any;
  public loading = false;
  public dataArr: any = [];
  public index = 0;
  public isLoading: boolean = false;

  constructor(
    public sanitizer: DomSanitizer,
    private store: Store<any>,
    private configService: ConfigurationService
  ) {}

  ngOnInit() {
    this.getLoginUser();
    this.getProUser();
    this.getMarketingPageArticle();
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
  getImageFromContent(data): string {
    var div = document.createElement("div");
    div.innerHTML = data.content;
    var firstImage = div.getElementsByTagName("img")[0];
    var imgSrc = firstImage ? firstImage.src : "";
    return imgSrc;
  }
  getProUser() {
    this.loading = true;
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res && res.proUser) {
          this.loading = false;
          this.business = op.get(res.proUser, "business");
        } else {
          this.loading = false;
        }
      });
  }

  async getMarketingPageArticle() {
    this.isLoading = true
    this.dataArr = await this.configService.getMarketingPageArticle();
    this.dataArr.reverse()
    this.isLoading = false
  }

  goToArticle(url) {
    window.location.href = url
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
