// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
// export const environment = {
//   production: false,
//   SITE_NAME: 'EWO',
//   apiUrl: 'https://staging.ewo360.com:8900',
//   SITE_URL: 'https://staging.ewo360.com:4203',
//   cookieDomain: 'staging.ewo360.com',
//   WP_LINK: 'https://staging.ewo360.com/',
//   WP_STORIES_LINK: 'https://staging.ewo360.com/stories/',
//   DISSCUSSION_LINK: 'https://staging.ewo360.com:4567/',
//   WP_API_URL: 'https://staging.ewo360.com/wp-apis.php',
//   notificationURL: 'https://staging.ewo360.com:4567/notifications',
//   bucketURL: 'https://ewodemo.s3.amazonaws.com/',
//   chatURL: 'https://staging.ewo360.com:4567/user',
//   FACEBOOK_CLIENT_ID: '2704495453005792',
//   GOOGLE_OAUTH_CLIENT_ID: '11022523496-vn1eop9jueo4sj67k93ceiluo06nu2ag.apps.googleusercontent.com',
//   GOOGLE_OAUTH_API_KEY: 'AIzaSyDNkUirQqq6T0L0TqupvzdTwrZ9FPq380Q',
//   GOOGLE_reCAPTCHA_KEY: '6Lffz80ZAAAAANKeCW-ou4lA0SaGUUvgcav0a2kI'
// };

//  const baseUrl = "https://dev.ewo360.com";

const baseUrl = "https://staging.ewo360.com";
// const baseUrl = "http://44.234.49.38";
// const baseUrl = "http://localhost";

// const baseUrl = "http://ec2-44-234-49-38.us-west-2.compute.amazonaws.com";


export const environment = {
  production: false,
  SITE_NAME: `EWO`,
  apiUrl: `${baseUrl}:8900`,
  SITE_URL: baseUrl,
  cookieDomain: `alpha.ewo360.com`,
  WP_LINK: `${baseUrl}/magazine`,
  WP_STORIES_LINK: `${baseUrl}/magazine/`,
  DISSCUSSION_LINK: `${baseUrl}/conversations/`,
  WP_API_URL: `${baseUrl}/magazine/wp-apis.php`,
  bucketURL: `https://d3hcv6wq48r0v5.cloudfront.net/`,
  notificationURL: `${baseUrl}/conversations/notifications`,
  chatURL: `${baseUrl}/conversations/user`,
  FACEBOOK_CLIENT_ID: `2704495453005792`,
  GOOGLE_OAUTH_CLIENT_ID: `11022523496-vn1eop9jueo4sj67k93ceiluo06nu2ag.apps.googleusercontent.com`,
  GOOGLE_OAUTH_API_KEY: `AIzaSyDNkUirQqq6T0L0TqupvzdTwrZ9FPq380Q`,
  GOOGLE_reCAPTCHA_KEY: `6Lffz80ZAAAAANKeCW-ou4lA0SaGUUvgcav0a2kI`,
  socketUrl: `${baseUrl}:8900`,
  sslPrivateKey: '',
  sslCertificate: '',
  sslCertificateCA: '',
  applicationPath: '/var/www/ewo',
  safeBrowsingApiUrl: 'https://safebrowsing.googleapis.com/v4/threatMatches:find',
  safeBrowsingApiKey: 'AIzaSyAJgIt2ceubnw4jsVYoYG95x6qL52p4Z2c',
  supabase: {
    url: 'https://nnixtykbulomhioqfqon.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5uaXh0eWtidWxvbWhpb3FmcW9uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MTcwMTksImV4cCI6MjA3MjI5MzAxOX0.Xcrq5DYDlmka9B1x3cq_puO60VM75FqZ3z9Teao8B48',
    oidc: {
      clientId: 'angular-frontend',
      redirectUrl: 'http://localhost:4000/auth/callback'
    }
  }
};


/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
