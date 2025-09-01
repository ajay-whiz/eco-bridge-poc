import {AbstractControl, FormControl, Validators} from '@angular/forms';
import  moment from 'moment';
import * as op from 'object-path';

export const COOKIE_NAME: any = 'auth_token';
export const ALL_USER_ROLES: any[] = ['author', 'user_basic', 'user-premium', 'content_team', 'access', 'pro-basic', 'pro-premium','ops'];
export const USER_ROLES: any[] = ['author', 'user_basic', 'user-premium', 'content_team', 'access','ops'];
export const PRO_USER_ROLES: any[] = ['pro-basic', 'pro-premium'];
export const DATE_FORMAT: any = 'MM DD YYYY';
export const DATE_FORMAT2: any = 'MMM DD YYYY';
export const DATE_FORMAT3: any = 'DD MM YYYY';
export const DATE_FORMAT4: any = 'DD MMM YYYY';
export const DATE_FORMAT5: any = 'MM DD YY';
export const COOKIES_EXPIRED_WITH_REMENBER: any = 30;
export const COOKIES_EXPIRED_WITHOUT_REMENBER: any = 7;
export class DateValidator {
  static dateValidator(AC: AbstractControl) {
    let dateValid = moment(AC.value, DATE_FORMAT2, true).isValid();
    if (!dateValid) {
      dateValid = moment(AC.value, DATE_FORMAT, true).isValid();
    }
    if (AC && AC.value && !dateValid) {
      return {'dateValidator': true};
    }
    return null;
  }
}
export class LaunchDateValidator {
  static dateValidator(AC: AbstractControl) {
    const value = AC.value;
    let dateValid = moment(value, DATE_FORMAT2, true).isValid();
    const year = moment(value).year();
    const currentYear = moment().year();
    if (!dateValid) {
      dateValid = moment(value, DATE_FORMAT, true).isValid();
    }
    if (AC && value && (!dateValid || year < 1800 || year > currentYear)) {
      return {'dateValidator': true};
    }
    return null;
  }
}

export class DateValidatorWithDMY {
  static dateValidator(AC: AbstractControl) {
    const datePattern = /^\d{2} \d{2} \d{4}$/; // DD MM YYYY format

    if (AC && AC.value && (!moment(AC.value, 'DD MM YYYY', true).isValid() || !datePattern.test(AC.value))) {
      return {'dateValidatorWithDMY': true};
    }
    return null;
  }
}
export class EmailsValidator {
  static emailsValidator(AC: AbstractControl) {
    if (AC.value) {
      const emails = AC.value.split(',');
      // const forbidden = emails.map(email => email ? Validators.email(new FormControl(email)) : {email: true}).find((o) => o && o.email);
      if (emails.every( email => email.trim().match(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,6}$/))) {
        return null;
      }
      return  {emailsValidator: true};
    }
    return null;
  }
}

export class SpaceValidator {
  static cannotContainSpace(control: any): any | null {
    if (control.value && control.value.trim() === '') {
      return {cannotContainSpace: true};
    }
    return null;
  }
}
