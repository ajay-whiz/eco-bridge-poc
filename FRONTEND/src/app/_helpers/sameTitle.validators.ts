import { AbstractControl, UntypedFormGroup, ValidatorFn } from "@angular/forms";

export function duplicateNameValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } => {
    if (!control || typeof control.value !== 'string') return;
    if (control.value === "") {      
      setTimeout(() => {
        this.title.controls.map((ctrl: UntypedFormGroup) => {
          ctrl.get("value").setErrors(null);
        });
        const previousTitles: string[] = this.title.value.filter(c => typeof c.value === 'string').map((t) => t.value.toLowerCase());
        let currentTitles:any = [];
        this.title.value.map((value) => {
          currentTitles.push(value.value)
        });
        let array = getDuplicates(currentTitles);
        let removeEmptyFromArray = Object.keys(array).filter(value => value != "");

        if(removeEmptyFromArray.length > 0){
          for(let key of removeEmptyFromArray){
            if(array[key].length > 1){
              for(let i=0; i < array[key].length -1; i++){
                this.title.controls[array[key][i]].get("value").setErrors({
                  duplicateNameError: {
                    value: this.title.controls[array[key][i]].value,
                    message: 'Duplicate column title.'
                  }
                })
              }
            } else {
              this.title.controls[array[key][0]].get("value").setErrors(null);
            }
          }
        }
        return;
      }, 500)

    }
    
    // const previousTitles: string[] = this.title.value.filter(c => typeof c.value === 'string').map((t) =>
    //   t.value.toLowerCase()
    // );
    // const newTitle = control.value.toLowerCase();
    // const index = previousTitles.findIndex((title) => title === newTitle);
    // if (index > -1) {
    //   this.title.controls.filter(c => typeof c.value.value === 'string').map((ctrl: UntypedFormGroup) => {
    //     if (ctrl.value.value.toLowerCase() === previousTitles[index]) {
    //         ctrl.get("value").setErrors({
    //           duplicateNameError: {
    //             value: ctrl.value,
    //             message: "Duplicate column title.",
    //           },
    //         })
    //       } else {
    //       ctrl.get("value").setErrors(null);
    //     }
    //   });
    // } else {
      setTimeout(() => {
        this.title.controls.map((ctrl: UntypedFormGroup) => {
          ctrl.get("value").setErrors(null);
        });
        let currentTitles:any = [];
        this.title.value.map((value) => {
          currentTitles.push(value.value)
        });
        let array = getDuplicates(currentTitles);
        let removeEmptyFromArray = Object.keys(array).filter(value => value != "");
        if(removeEmptyFromArray.length > 0){
           for(let key of removeEmptyFromArray){
             if(array[key].length > 1){
               for(let i=0; i < array[key].length -1; i++){
                 this.title.controls[array[key][i]].get("value").setErrors({
                   duplicateNameError: {
                     value: this.title.controls[array[key][i]].value,
                     message: 'Duplicate column title.'
                   }
                 })
               }
             } else {
              this.title.controls[array[key][0]].get("value").setErrors(null)
             }
           }
        }
        return null;
      }, 500)
    // }
  };
}

let getDuplicates = function (arr) {
  var duplicates = {};
  for (var i = 0; i < arr.length; i++) {
      if(duplicates.hasOwnProperty(arr[i])) {
          duplicates[arr[i]].push(i);
      } else if (arr.lastIndexOf(arr[i]) !== i) {
          duplicates[arr[i]] = [i];
      }
  }

  return duplicates;
};