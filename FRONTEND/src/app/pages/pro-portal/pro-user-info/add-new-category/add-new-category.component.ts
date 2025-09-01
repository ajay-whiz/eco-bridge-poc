import { Component, Inject, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BusinessService } from '../../../../_services/business/business.service';

@Component({
  selector: 'add-new-category',
  templateUrl: './add-new-category.component.html',
  styleUrls: ['./add-new-category.component.scss'],
  standalone:false
})
export class AddNewCategoryComponent {

  private businessService = inject(BusinessService);

  public category = '';
  public isSave = false;


  constructor(private dialogRef: MatDialogRef<AddNewCategoryComponent>,
    @Inject(MAT_DIALOG_DATA) public data,
  ) { }

  nextEvent() {
    this.dialogRef.close({
      event: "Next"
    });
    // this.isSave = true;
    // this.category = this.data.category && this.data.category.name ? this.data.category.name : this.data.category;
    // this.businessService.matchCategory(this.category).subscribe({
    //   next:(res) => {
    //     const category = res.results.categories;
    //     const subCategory = res.results.subcategories;
    //     const data = category.length ? category[0] : subCategory.length ? subCategory[0] : this.category;
    //     this.dialogRef.close({
    //       event: "Next",
    //       data: data
    //     });
    //     this.isSave = false;
    //   },
    //   error:(err)=> {
    //     this.isSave = false;
    //   },
    // });
  }

  closeEvent() {
    this.dialogRef.close({ event: "Cancel" });
  }

}
