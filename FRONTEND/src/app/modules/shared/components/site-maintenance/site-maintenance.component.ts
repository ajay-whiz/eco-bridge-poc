import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-site-maintenance',
  templateUrl: './site-maintenance.component.html',
  styleUrls: ['./site-maintenance.component.scss'],
  standalone:false
})
export class SiteMaintenanceComponent {

  @Input() maintenance:any;

  ngOnInit(){
    console.log('Maintenance page loaded  :>> ');
  }
}
