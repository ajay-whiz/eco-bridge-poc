import {Component, OnInit} from '@angular/core';
import { ConfigurationService } from '../../_services/configuration/configuration.service';

@Component({
  selector: 'app-ewo',
  templateUrl: './ewo.component.html',
  styleUrls: ['./ewo.component.scss'],
  standalone:false
})
export class EWOComponent implements OnInit {

  public isSiteMaintenanceMode:boolean = false;
  public mainTenanceDates:any;
  constructor(private configurationService : ConfigurationService) {
  }

  ngOnInit() {
    this.configurationService.isMaintenanceMode$.subscribe((mode:any)=>{
      this.isSiteMaintenanceMode = mode?.mode;
      this.mainTenanceDates = mode;
    });
  }

}
