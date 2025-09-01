import { Component, HostListener, Inject, Injector, PLATFORM_ID, Renderer2, ElementRef, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { filter, map, mergeMap, Subject, takeUntil, tap } from 'rxjs';
import { AuthService } from './_services/auth/auth.service';
import { ZipcodeService } from './modal/change-zipcode/change-zipcode.service';
import { SignUpPopupTimerService } from './_services/sign-up-popup-timer/sign-up-popup-timer.service';
import { ProUserTimerService } from './_services/pro-user-timer/pro-user-timer.service';
import { SignUpDialogService } from './modal/sign-up-popup/sign-up-dialog.service';
import { ImageGalleryService } from './_services/image-gallery/image-gallery.service';
import { Meta } from '@angular/platform-browser';
import { ThirdPartyCookiesDialogService } from './modal/third-party-cookies/third-party-cookies-dialog.service';
import { ConfigurationService } from './_services/configuration/configuration.service';
import { CommonModule, isPlatformBrowser, DOCUMENT } from '@angular/common';
import { PRO_USER_ROLES } from './constant';
import { environment } from '../environments/environment';
import * as op from "object-path";
import * as _ from "lodash";

declare var gtag;

@Component({
  selector: 'app-root',
  imports: [CommonModule,RouterOutlet,NgxSpinnerModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  title = 'ewo-front';
  public currentUser: any;
  public proUser: any;
  public destroy$: any = new Subject<any>();
  public isPageLoaded: any = false;
  public sessionUserLocation;
  public imgID: any;
  image_gallary: any;
  public isSignUpFormIsVisible: any = true;

  @HostListener('window:scroll', ['$event'])
  isScrolledIntoView(){
    if (isPlatformBrowser(this.platformId)) {
      let element = this.document.getElementById('sign_Up_Form');
      if(element){
        const rect = element?.getBoundingClientRect();
        const topShown = rect.top >= 0;
        const bottomShown = rect.bottom <= (this.document.defaultView?.innerHeight || 0);
        this.isSignUpFormIsVisible = topShown && bottomShown;
      }
      
      // Handle scroll-to-top button visibility
      this.handleScrollToTopVisibility();
    }
  }

  @HostListener('window:resize', ['$event'])
  onWindowResize() {
    if (isPlatformBrowser(this.platformId)) {
      this.handleScrollToTopVisibility();
    }
  }

  constructor(
    @Inject(PLATFORM_ID) private platformId,
    @Inject(DOCUMENT) private document: Document,
    private injector: Injector,
    public router: Router,
    private store: Store<any>,
    private spinner: NgxSpinnerService,
    private _auth: AuthService,
    public zipcodeService: ZipcodeService,
    private supTimerService: SignUpPopupTimerService,
    private proUserTimerService: ProUserTimerService,
    private signUpDialogService: SignUpDialogService,
    private imgGalleryService: ImageGalleryService,
    private activatedRoute: ActivatedRoute,
    private meta: Meta,
    private thirdPartyCookiesDialog: ThirdPartyCookiesDialogService,
    private configurationService : ConfigurationService,
    private renderer: Renderer2,
    private elementRef: ElementRef
  ) { }

  ngOnInit() {
    console.log("Angular - 19");
    this.siteMaintenance();
    this._auth.checkCookiesIsExpired();
    this.imgGalleryService.setMetatag$.subscribe( res =>{
      res.forEach(item => this.meta.updateTag(item))
    });
    this.getProUser();
    if (isPlatformBrowser(this.platformId)) {
      // this.injector.get(NgcCookieConsentService); temp comment
      this.supTimerService.stopTimer();

      this.router.events
        .pipe(takeUntil(this.destroy$))
        .subscribe(async (event: any) => {
          if (event instanceof NavigationStart) {
            this.supTimerService.stopTimer();
            this.proUserTimerService.stopTimer();
          }
          if (event instanceof NavigationEnd) {
            const is_complete: any = op.get(
              this.proUser,
              "business.is_complete"
            );
            const role: any = op.get(this.proUser, "role");
            if (
              PRO_USER_ROLES.indexOf(role) > -1 &&
              !is_complete &&
              !event.url.includes("growth") &&
              !event.url.includes("resume-registration")
            ) {
              this.router.navigate(["/pro/resume-registration"]);
            }
            this.showCookieConsentOnHome(event.url === "/");
            if (event.url.includes("logout=logout")) {
              const resZip: any = await (
                await this.zipcodeService.getAsyncRemembarMe()
              ).toPromise();
              const responseData = resZip.location;
              this.sessionUserLocation = responseData;
              const rememberMe: any =
                this.sessionUserLocation && this.sessionUserLocation.remember;
              if (!rememberMe) {
                await this.zipcodeService
                  .removeRemembarMe()
                  .then(async () => {
                    await this._auth.logout();
                  })
                  .catch((err) =>
                    console.error("header removeRemembarMe ==>", err)
                  );
              } else await this._auth.logout();
              window.location.href = `${environment.SITE_URL}/signin`;
            }
            if (
              !this._auth.getToken() &&
              !event.url.includes("signin")
            ) {
              this.supTimerService.startTimer(1000 * 60, 1000 * 60);
            }
            if (!this.currentUser) {
              gtag("config", "UA-152753552-1", {
                page_path: event.urlAfterRedirects,
              });
            } else {
              gtag("config", "UA-152753552-1", {
                user_id: this.currentUser._id,
                page_path: event.urlAfterRedirects,
              });
            }
            if (isPlatformBrowser(this.platformId)) {
              setTimeout(() => {
                this.isPageLoaded = true;
                this.initializeAngularEvents();
              }, 100);
            }
          }
        });
      setTimeout(() => {
        this.thirdPartyCookiesDialog.openModal();
        // Add event listener for Manage Preferences button
        this.renderer.listen(this.document, 'click', (event: any) => {
          if (event.target && event.target.classList.contains('cc-manage-preferences')) {
            event.preventDefault();
            this.thirdPartyCookiesDialog.openModalNew();
          }
        });
      }, 100);
    }

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => this.activatedRoute),
        map((route: any) => {
          while (route.firstChild) {
            route = route.firstChild;
          }
          return route;
        }),
        filter((route: any) => route.outlet === 'primary'),
        mergeMap((route: any) => route.data),
        tap(async () => {
            await this.store.select('imageGallery')
            .pipe(takeUntil(this.destroy$))
            .subscribe((res) => {
              if (!!res) {
                const desc = this.meta.updateTag({ name: 'description', content: `crr_user ${this.currentUser.name} ___ promotion_title ${res?.image?.promotion_title ? res?.image?.promotion_title : ''}`})
              }
            });
        })
      ).subscribe()

  }

  ngAfterViewInit() {
    this.supTimerService
      .onTimeout()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.signUpDialogService.openModal(false, this.isSignUpFormIsVisible);
      });
    this.proUserTimerService
      .onTimeout()
      .pipe(takeUntil(this.destroy$))
      .subscribe(async () => {
        this.proUserTimerService.stopTimer();
        this.spinner.show();
        await this._auth.logout();
        this.spinner.hide();
        this.router.navigate(["/signin"]);
      });
    this.store
      .select("loginUser")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.currentUser =
          _.isObject(res) && _.isObject((res as any).data) && (res as any).data ? (res as any).data : null;
      });
  }

  initializeAngularEvents() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Back to top functionality
    this.setupBackToTopButton();
    
    // Menu toggle functionality
    this.setupMenuToggle();
    
    // Navigation functionality
    this.setupNavigation();
    
    // Search functionality
    this.setupSearchToggle();
  }

  private setupBackToTopButton() {
    const backToTopBtn = this.document.getElementById('backToTop');
    if (backToTopBtn) {
      this.renderer.listen(backToTopBtn, 'click', (e: Event) => {
        e.preventDefault();
        this.scrollToTop();
      });
    }
  }

  private scrollToTop() {
    if (isPlatformBrowser(this.platformId)) {
      this.document.defaultView?.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }

  private handleScrollToTopVisibility() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const scroll = this.document.defaultView?.scrollY || 0;
    const windowWidth = this.document.defaultView?.innerWidth || 0;
    const goTopElements = this.document.querySelectorAll('.goTop');
    
    goTopElements.forEach(element => {
      if (scroll >= 300 && windowWidth > 0) {
        this.renderer.addClass(element, 'active');
        this.renderer.addClass(element, 'fadeInRight');
        this.renderer.addClass(element, 'animated1');
      } else {
        this.renderer.removeClass(element, 'active');
        this.renderer.removeClass(element, 'fadeInRight');
        this.renderer.removeClass(element, 'animated1');
      }
    });
  }

  private setupMenuToggle() {
    // Handle closed menu toggle
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('js-menu_toggle') && target.classList.contains('closed')) {
        e.preventDefault();
        this.renderer.removeClass(target, 'closed');
        this.renderer.addClass(target, 'opened');
        
        const sideMenu = this.document.querySelector('.side_menu');
        if (sideMenu) {
          this.renderer.setStyle(sideMenu, 'left', '0px');
        }
      }
    });

    // Handle opened menu toggle
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('js-menu_toggle') && target.classList.contains('opened')) {
        e.preventDefault();
        this.renderer.removeClass(target, 'opened');
        this.renderer.addClass(target, 'closed');
        
        const sideMenu = this.document.querySelector('.side_menu');
        if (sideMenu) {
          this.renderer.setStyle(sideMenu, 'left', '-340px');
        }
      }
    });
  }

  private setupNavigation() {
    // Handle nav toggle
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('nav')) {
        const navElements = this.document.querySelectorAll('.nav');
        const navigationParts = this.document.querySelectorAll('.navigation-part');
        
        navElements.forEach(nav => {
          if (nav.classList.contains('is-active')) {
            this.renderer.removeClass(nav, 'is-active');
          } else {
            this.renderer.addClass(nav, 'is-active');
          }
        });
        
        navigationParts.forEach(part => {
          if (part.classList.contains('is-active2')) {
            this.renderer.removeClass(part, 'is-active2');
          } else {
            this.renderer.addClass(part, 'is-active2');
          }
        });
      }
    });

    // Handle nav inner click
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('navInner')) {
        const navElements = this.document.querySelectorAll('.nav');
        const navigationParts = this.document.querySelectorAll('.navigation-part');
        
        navElements.forEach(nav => {
          this.renderer.removeClass(nav, 'is-active');
        });
        
        navigationParts.forEach(part => {
          this.renderer.removeClass(part, 'is-active2');
        });
      }
    });
  }

  private setupSearchToggle() {
    // Handle search icon click
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('searchicon')) {
        const mobileSearch = this.document.querySelector('.moblieSearch');
        const closeSearch = this.document.querySelector('.closeSearch');
        const mobileView = this.document.querySelector('.mobileview');
        
        if (mobileSearch) {
          if (mobileSearch.classList.contains('searchfull')) {
            this.renderer.removeClass(mobileSearch, 'searchfull');
          } else {
            this.renderer.addClass(mobileSearch, 'searchfull');
          }
        }
        
        if (closeSearch) {
          this.renderer.removeClass(closeSearch, 'searchfull');
        }
        
        if (mobileView) {
          this.renderer.addClass(mobileView, 'search-open');
        }
      }
    });

    // Handle close search click
    this.renderer.listen(this.document, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.classList.contains('closeSearch')) {
        const mobileSearch = this.document.querySelector('.moblieSearch');
        const mobileView = this.document.querySelector('.mobileview');
        
        if (mobileSearch) {
          this.renderer.removeClass(mobileSearch, 'searchfull');
        }
        
        if (mobileView) {
          this.renderer.removeClass(mobileView, 'search-open');
        }
      }
    });
  }

  showCookieConsentOnHome(isHomePage: boolean) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    
    const cols = this.document.getElementsByClassName(
      "cc-revoke cc-bottom cc-animate"
    );
    for (let i = 0; i < cols.length; i++) {
      const element = cols[i] as HTMLElement;
      this.renderer.setStyle(element, 'display', isHomePage ? null : 'none');
    }
  }

  getProUser() {
    this.store
      .select("pro")
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.proUser = op.get(res, "proUser");
        // const user: any = op.get(res, 'proUser');
        // const business: any = op.get(user, 'business');
        // const is_complete: any = op.get(business, 'is_complete');
        // const is_paused: any = op.get(business, 'is_paused');
        // if (!is_complete && is_paused) {
        //   const paused_at: any = op.get(business, 'paused_at');
        //   if (paused_at) {
        //     const now: any = moment();
        //     const then: any = moment(paused_at);
        //     const ms: any = moment(now, 'DD/MM/YYYY HH:mm:ss').diff(moment(then, 'DD/MM/YYYY HH:mm:ss'));
        //     const duration: any = moment.duration(ms);
        //     const minutes: any = duration.minutes();
        //     if (minutes <= 15) {
        //       const seconds: any = (15 - minutes) * 60;
        //       this.proUserTimerService.startTimer(1000 * seconds, 1000 * seconds);
        //     }
        //   }
        // }
      });
  }

  private siteMaintenance(){
    this.configurationService.getHomeContent().then((res:any)=>{
      const mainTenanceData = {
        mode : res?.data?.maintenance_mode,
        end_date : res?.data?.end_date1,
        start_date : res?.data?.start_date1
      }
      this.configurationService.siteMaintenance$.next(mainTenanceData);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }
}
