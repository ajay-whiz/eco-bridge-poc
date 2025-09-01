import {NgModule} from '@angular/core';
import {CommonModule, DecimalPipe} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {TabsModule} from 'ngx-bootstrap/tabs';
import {TypeaheadModule} from 'ngx-bootstrap/typeahead';
import {RECAPTCHA_SETTINGS, RecaptchaFormsModule, RecaptchaModule, RecaptchaSettings} from 'ng-recaptcha';
import {RouterModule} from '@angular/router';
// import {NgxMaskModule} from 'ngx-mask'; temp comment
import {NgSelectModule} from '@ng-select/ng-select';
// import { GooglePlaceModule } from "ngx-google-places-autocomplete"; temp comment
import { MatTooltipModule } from '@angular/material/tooltip';

import { environment } from '../../../../environments/environment';
import { CredentialsComponent } from '../../../modal/pro-modal/credentials/credentials.component';
import { SampleEmailComponent } from '../../../modal/pro-modal/sample-email/sample-email.component';

import { BusinessService } from '../../../_services/business/business.service';

import { BasicRegistrationComponent } from './basic-registration/basic-registration.component';
import { BusinessProfileComponent } from './business-profile/business-profile.component';
import { RatingsAndReviewsComponent } from './ratings-and-reviews/ratings-and-reviews.component';
import { SocialMediaComponent } from './social-media/social-media.component';
import { FinalizeProfileComponent } from './finalize-profile/finalize-profile.component';
import { TestimonialsComponent } from './testimonials/testimonials.component';
import { RecognitionsComponent } from './recognitions/recognitions.component';
import { StaffBiasComponent } from './staff-bias/staff-bias.component';
import { AddLocationsComponent } from './add-locations/add-locations.component';
import { AccountSecurityComponent } from './account-security/account-security.component';
import { AccountHomeComponent } from './account-home/account-home.component';
import { BillingAndPaymentsComponent } from './billing-and-payments/billing-and-payments.component';
import { ConfigurationService } from '../../../_services/configuration/configuration.service';
import { UserPreferencesOptionComponent } from './user-preferences-option/user-preferences-option.component';
import { InsuranceComponent } from './insurance/insurance.component';
import { ProUserServicesTableComponent } from './pro-user-services-table/pro-user-services-table.component';
import { ProUserConditionsTableComponent } from './pro-user-conditions-table/pro-user-conditions-table.component';
import { MatTableModule } from '@angular/material/table';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { QuillModule } from 'ngx-quill';
import { SharedModule } from '../../../modules/shared/shared.module';
import { ProUserServicesCommaSeparetedComponent } from './pro-user-services-comma-separeted/pro-user-services-comma-separeted.component';
import { ProUserConditionsCommaSeparetedComponent } from './pro-user-conditions-comma-separeted/pro-user-conditions-comma-separeted.component';
import { NgOptionHighlightDirective } from '@ng-select/ng-option-highlight';
import { AddNewCategoryComponent } from './add-new-category/add-new-category.component';
import { ReviewConfirmationComponent } from './review-confirmation/review-confirmation.component';

@NgModule({
    declarations: [
        BasicRegistrationComponent,
        BusinessProfileComponent,
        RatingsAndReviewsComponent,
        SocialMediaComponent,
        FinalizeProfileComponent,
        TestimonialsComponent,
        RecognitionsComponent,
        StaffBiasComponent,
        AddLocationsComponent,
        AccountHomeComponent,
        BillingAndPaymentsComponent,
        AccountSecurityComponent,
        UserPreferencesOptionComponent,
        InsuranceComponent,
        ProUserServicesTableComponent,
        ProUserConditionsTableComponent,
        ProUserServicesCommaSeparetedComponent,
        ProUserConditionsCommaSeparetedComponent,
        AddNewCategoryComponent,
        ReviewConfirmationComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TabsModule.forRoot(),
        // NgxMaskModule.forRoot(), temp comment
        TypeaheadModule.forRoot(),
        RecaptchaModule,
        RecaptchaFormsModule,
        CredentialsComponent,
        RouterModule,
        NgSelectModule,
        // GooglePlaceModule,
        CommonModule,
        ReactiveFormsModule,
        MatTableModule,
        FormsModule,
        RouterModule,
        ModalModule.forRoot(),
        QuillModule.forRoot(),
        SampleEmailComponent,
        AngularEditorModule,
        SharedModule,
        NgOptionHighlightDirective
    ],
    exports: [
        BasicRegistrationComponent,
        InsuranceComponent,
        BusinessProfileComponent,
        RatingsAndReviewsComponent,
        SocialMediaComponent,
        FinalizeProfileComponent,
        TestimonialsComponent,
        RecognitionsComponent,
        StaffBiasComponent,
        AddLocationsComponent,
        AccountHomeComponent,
        BillingAndPaymentsComponent,
        AccountSecurityComponent,
        UserPreferencesOptionComponent,
        ProUserConditionsTableComponent,
        ProUserServicesTableComponent,
    ],
    providers: [
        BusinessService, ConfigurationService,
        {
            provide: RECAPTCHA_SETTINGS,
            useValue: { siteKey: environment.GOOGLE_reCAPTCHA_KEY } as RecaptchaSettings,
        },
        BusinessService, ConfigurationService,DecimalPipe
    ]
})
export class ProUserInfoModule {
}
