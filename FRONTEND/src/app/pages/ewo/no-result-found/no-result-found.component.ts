import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: "app-no-result-found",
  templateUrl: "./no-result-found.component.html",
  styleUrls: ["./no-result-found.component.scss"],
  standalone:false
})
export class NoResultFoundComponent implements OnInit {
  public imageCounter = 0;
  public searchStr = "";
  public searchStrKey = "";

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe((res:any) => {
      this.searchStr = res.search;
      this.searchStrKey = res.category;
    })
  }
}
