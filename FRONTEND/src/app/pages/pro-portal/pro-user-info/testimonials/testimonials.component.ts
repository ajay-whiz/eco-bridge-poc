import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from "@angular/core";
import { UntypedFormGroup } from "@angular/forms";
import { Store } from "@ngrx/store";
import { Subject } from "rxjs";
import * as moment from "moment";
import * as op from "object-path";
import { DATE_FORMAT  } from "../../../../constant";
import { BusinessService } from "../../../../_services/business/business.service";
import { ConfirmDialogService } from "../../../../modal/confirm/confirm-dialog.service";
import { takeUntil } from "rxjs/operators";

@Component({
  selector: "app-testimonials",
  templateUrl: "./testimonials.component.html",
  styleUrls: ["./testimonials.component.scss"],
  standalone:false
})
export class TestimonialsComponent implements OnInit, OnDestroy {
  @Output() next = new EventEmitter<any>();
  @Output() previous = new EventEmitter<any>();
  @Input() newUser: any;
  @Input() editUser: any;
  public testimonialForm: UntypedFormGroup;
  public proUser: any;
  public business: any;
  public destroy$: any = new Subject<any>();
  public isAddMore: any = false;
  public isEnableSave: any = [];
  public allTestimonials: any = [];
  public getBusinessId: any;
  constructor(
    private businessService: BusinessService,
    private store: Store<any>,
    private confirmDialogService: ConfirmDialogService
  ) {}

  ngOnInit() {
    this.getProUser();
    this.allTestimonials = op.get(this.business, "testimonials", []);
    this.getBusinessId = op.get(this.business, "_id");
    if (this.allTestimonials.length == 0) { 
      this.onAddTestimonial(true);
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        if (res && res.proUser) {
          this.proUser = res.proUser;
          this.business = op.get(res.proUser, "business");
          console.log({
            proUser: this.proUser,
            business: this.business,
          });
          // this.updateTestimonialForm();
        }
      });
  }


  // add testimonail
  async onAddTestimonial(event) {
    if (event) {
      const data = {
        testimonial: '',
        provider: '',
        relationship: '',
        provided_at: '',
        seq:''
      }
      this.allTestimonials.push(data);
    }
  }

  // delete testimonail
  async onDeletTestimonial(data) {
    const title: any = "Delete testimonial?";
    const message: any = "Are you sure want to delete this testimonial?";
    const res = await this.confirmDialogService.confirm(title, message);
    if (res) {
      if (data.id == null && data.index >= 0) {
       this.allTestimonials.splice(data.index,1);
       if (this.allTestimonials.length == 0) {
        this.onAddTestimonial(true);
      }
      } else {
        this.businessService
        .deleteTestimonial(this.business._id, data.id)
        .subscribe(async (delRes) => {
          if (delRes["status"] === "success") {
            this.allTestimonials.splice(data.index, 1);
            if (this.allTestimonials.length == 0) {
              this.onAddTestimonial(true);
            }
          } else {
            await this.confirmDialogService.confirm(
              "Error",
              delRes["message"] || "Something went wrong."
            );
          }
        });

      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
