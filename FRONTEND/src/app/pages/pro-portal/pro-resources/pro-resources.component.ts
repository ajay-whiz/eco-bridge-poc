import { Router } from '@angular/router';
import { Component, Inject, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { ConfigurationService } from '../../../_services/configuration/configuration.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-pro-resources',
  templateUrl: './pro-resources.component.html',
  styleUrls: ['./pro-resources.component.scss'],
  standalone:false
})
export class ProResourcesComponent implements OnInit {
  public index = 0;
  public dataArr: any = [];
  public WP_LINK = `${environment.WP_LINK}`;
  public isLoading: boolean = false;

  constructor(public sanitizer: DomSanitizer, private configService: ConfigurationService) {
  }

  ngOnInit() {
    this.isLoading = true
    this.getProResourcePageArticle();
  }

  async getProResourcePageArticle() {
    this.dataArr = await this.configService.getProResourcePageArticle();
    this.isLoading = false
  }


  goToArticle(url) {
    window.location.href = url
  }
}
