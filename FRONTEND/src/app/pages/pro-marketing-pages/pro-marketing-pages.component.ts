import { Component, OnInit } from '@angular/core';
import { ConfigurationService } from '../../_services/configuration/configuration.service';

@Component({
  selector: 'app-pro-marketing-pages',
  templateUrl: './pro-marketing-pages.component.html',
  styleUrls: ['./pro-marketing-pages.component.scss'],
  standalone:false
})
export class ProMarketingPagesComponent implements OnInit {

 
  public isSiteMaintenanceMode:boolean = false;
  public mainTenanceDates:any;


  constructor(private configurationService : ConfigurationService) {
  }

  ngOnInit() {
    this.configurationService.getHomeContent().then((res:any)=>{
      const mainTenanceData = {
        mode : res?.data?.maintenance_mode,
        end_date : res?.data?.end_date,
        start_date : res?.data?.start_date
      }
      this.configurationService.siteMaintenance$.next(mainTenanceData);
    });
    this.configurationService.isMaintenanceMode$.subscribe((mode:any)=>{
      this.isSiteMaintenanceMode = mode?.mode;
      this.mainTenanceDates = mode;
    });
  }

}
