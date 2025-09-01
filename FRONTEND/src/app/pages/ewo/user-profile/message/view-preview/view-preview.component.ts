import { Component, OnInit, Input } from '@angular/core';
import { MessageService } from '../message.service';
import { ProUserService } from '../../../../../_services/pro-user/pro-user.service';

@Component({
  selector: 'app-view-preview',
  templateUrl: './view-preview.component.html',
  styleUrls: ['./view-preview.component.scss'],
  standalone:false
})
export class ViewPreviewComponent implements OnInit {

  @Input() data: any;
  public preview: any[] = [];

  constructor(
    private messageService: MessageService,
    private proUserService: ProUserService,
  ) { }

  async ngOnInit() {
    if (this.data && this.data.message) {
      this.preview = await this.linkPreview(this.data.message);
    }
  }

  async linkPreview(message){
    var urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    var imageUrl = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi;
    let urls:any[] = message.match(urlRegex);
    if (urls && urls.length > 0) {
      let links:any[] = [];
      for (const link of urls) {
        if (link.match(imageUrl)) {
          return [];
        }
        const res = await this.proUserService.linkPreview({link: link});
        if (!!res) {
          links.push(res);
        }
      }
      return links;
    }
    return [];
  }

}
