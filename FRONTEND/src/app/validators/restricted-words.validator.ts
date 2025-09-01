import { AbstractControl, ValidationErrors } from '@angular/forms';

export class RestrictedWordsValidator {
  static restrictedWords = [
    'Administrator', 'Moderator', 'Forum', 'Community Manager', 'Site', 
    'Global Moderator', 'Super Admin', 'System', 'Admin', 'Site Admin','Community','Manager'
  ];

  static cannotContainRestrictedWords(control: AbstractControl): ValidationErrors | null {
    const value = control.value.toLowerCase();
    const hasRestrictedWord = RestrictedWordsValidator.restrictedWords.some(word => value.includes(word.toLowerCase()));
    if (hasRestrictedWord) {
      return { restrictedWord: true };
    }
    return null;
  }
}
