import { Component, ElementRef, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { ViewChild } from "@angular/core";
import { AlertDialogService } from "./../../../modal/alert/alert-dialog.service";
import { FeedbackService } from "./../../../_services/feedback/feedback.service";

@Component({
  selector: "app-feedback-form",
  templateUrl: "./feedback-form.html",
  styleUrls: ["./feedback-form.scss"],
  standalone:false
})
export class FeedbackFormComponent implements OnInit {
  @ViewChild("myInput") myInputVariable: ElementRef;

  feedbackForm!: FormGroup;
  submitted: boolean = false;
  websitePattern =
    "^(https?://)?(www\\.)?([-a-z0-9]{1,63}\\.)*?[a-z0-9][-a-z0-9]{0,67}[a-z0-9]\\.[a-z]{2,6}(/[-\\w@\\+\\.~#\\?&/=%]*)?$";
  fileType: string[] = ["image/png", "image/jpeg", "image/jpg", "application/pdf", "image/webp"];
  isImageInvalid: boolean = false;
  categoryType = [
    {
      name: "Report a bug",
      value: "Report a bug",
    },
    {
      name: "Request a feature",
      value: "Request a feature",
    },
    {
      name: "Performance issue",
      value: "Performance issue",
    },
    {
      name: "Feedback on content",
      value: "Feedback on content",
    },
    {
      name: "Other",
      value: "Other",
    },
  ];

  get f() {
    return this.feedbackForm.controls;
  }

  get images(): FormArray {
    return this.feedbackForm.get("images") as FormArray;
  }

  constructor(
    private feedbackService: FeedbackService,
    private alertService: AlertDialogService
  ) {}

  ngOnInit(): void {
    this.initFeedbackForm();
  }

  initFeedbackForm() {
    this.feedbackForm = new FormGroup({
      category: new FormControl(null, [Validators.required]),
      page_url: new FormControl("", [Validators.pattern(this.websitePattern)]),
      description: new FormControl("", [Validators.required]),
      images: new FormArray([]),
      btnName: new FormControl("Save", []),
    });
  }

  onFileSelect(event: any) {
    this.isImageInvalid = false;

    const files = event.target.files;
    while (this.images.length != 0) {
      this.removeImage(0);
    }

    for (let i = 0; i < files.length; i++) {
      const file = files.item(i);
      console.log(this.isFileSupported(file), file.type);
      if (this.isFileSupported(file)) {
        this.addImage(file);
      } else {
        this.isImageInvalid = true;
        while (this.images.length != 0) {
          this.removeImage(0);
        }
      }
    }
  }

  isFileSupported(file: File): boolean {
    console.log(file.type);
    return this.fileType.includes(file.type);
  }

  removeImage(index: number): void {
    this.images.removeAt(index);
  }

  addImage(file: File): void {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      this.images.push(new FormControl(file));
    };
  }

  submitForm() {
    this.submitted = true;
    if (this.feedbackForm.invalid || this.isImageInvalid) return;

    console.log(this.feedbackForm.value);
    let payload = {
      ...this.feedbackForm.value,
    };

    delete payload.btnName;

    const formData = new FormData();
    for (let key in payload) {
      if (key == "images") {
        if (payload[key].length != 0) {
          for (let image of payload[key]) {
            formData.append(key, image);
          }
        } else {
          formData.append(key, payload[key]);
        }
      } else {
        formData.append(key, payload[key]);
      }
    }

    this.feedbackForm.patchValue({ btnName: "Saving" });
    this.feedbackService
      .saveFeedbackForm(formData)
      .then((res: any) => {
        if (res.status == "success") {
          this.feedbackForm.patchValue({ btnName: "Saved" });
          this.alertService
            .alert(
              "Add another issue if you wish",
              "",
              "320px",
              "Issue saved"
            )
            .then((res: any) => {
              if (res) {
                this.resetForm();
                this.feedbackForm.patchValue({ btnName: "Save" });                
              }
            });
        }
      })
      .catch((error: any) => {
        this.feedbackForm.patchValue({ btnName: "Save" });
        console.log(error, "error");
      });
  }

  resetForm() {
    this.isImageInvalid = false;
    this.submitted = false;
    this.myInputVariable.nativeElement.value = "";
    this.feedbackForm.reset();
  }
}
