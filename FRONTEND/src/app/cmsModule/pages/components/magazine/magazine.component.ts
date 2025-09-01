import { Component } from '@angular/core';
import { CmsService } from '../../../services/cms/cms.service';

@Component({
  selector: 'app-magazine',
  templateUrl: './magazine.component.html',
  styleUrl: './magazine.component.scss',
  standalone:false,
})
export class MagazineComponent {
  stories: any[] = [];

  constructor(private _cmsService: CmsService) {}

  ngOnInit(): void {
    this.getPageData('stories');
  }

    getPageData(endpoint: string) {
    let req: any = {
      "customPopulate": "nested",
      "customDepth": "10",
    }; 
    this._cmsService.getCMSPageData(endpoint, req).subscribe({
      next: (res: any) => {
        this.stories = res.data;
      },
      error: (error: any) => {
        console.error(`Error fetching data from ${endpoint}:`, error);
        throw error;
      },
    }); 
  }

}
