import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import {CommonModule} from '@angular/common';
import {MatDialogModule} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
selector: 'app-rating-calculated',
  templateUrl: './rating-calculated.component.html',
  styleUrls: ['./rating-calculated.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule]
})
export class RatingCalculatedComponent implements OnInit {

  constructor(private dialog: MatDialogRef<RatingCalculatedComponent>) { }

  ngOnInit() {
  }

  closeModal(){
    this.dialog.close();
  }
}
