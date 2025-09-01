const baseUrl = "https://dev.ewo360.com"
// const baseUrl = "http://44.234.49.38"
// const baseUrl = "http://localhost";

// const baseUrl = "http://ec2-44-234-49-38.us-west-2.compute.amazonaws.com"
export const environment = {
  production: false,
  SITE_NAME: `EWO`,
  apiUrl: `${baseUrl}:8900`,
  SITE_URL: baseUrl,
  cookieDomain: `dev.ewo360.com`,
  WP_LINK: `${baseUrl}/magazine/`,
  WP_STORIES_LINK: `${baseUrl}/magazine/`,
  DISSCUSSION_LINK: `${baseUrl}/conversations/`,
  WP_API_URL: `${baseUrl}/magazine/wp-apis.php`,
  bucketURL: `https://d3hcv6wq48r0v5.cloudfront.net/`,//https://ewodemo.s3.amazonaws.com/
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
  safeBrowsingApiUrl: 'https://safebrowsing.googleapis.com/v4/threatMatches:find',
  safeBrowsingApiKey: 'AIzaSyAJgIt2ceubnw4jsVYoYG95x6qL52p4Z2c'
};
