import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2, ElementRef, AfterViewInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { isPlatformBrowser } from '@angular/common';

import { AppState } from '../../../app.state';
import { SignUpDialogService } from '../../../modal/sign-up-popup/sign-up-dialog.service';
import { ConfigurationService } from '../../../_services/configuration/configuration.service';

@Component({
  selector: 'app-marketing',
  templateUrl: './marketing.component.html',
  styleUrls: ['./marketing.component.scss'],
  standalone: false,
})
export class MarketingComponent implements OnInit, AfterViewInit, OnDestroy {

  public efData: any;
  public destroy$: any = new Subject<any>();
  public catWellnessArr: any[] = [
    { name: 'Beauty & Antiaging', img: 'assets/img/category/beauty-antiaging.jpg' },
    { name: 'Nutrition', img: 'assets/img/category/nutrition.jpg' },
    { name: 'Weight Loss', img: 'assets/img/category/weightloss.jpg' },
    { name: 'Fitness', img: 'assets/img/category/fitness.jpg' },
    { name: 'Mind-Body', img: 'assets/img/category/mind-body.jpg' },
    { name: 'Families & Children', img: 'assets/img/category/families&Children.jpg' },
    { name: 'Workplace Wellness', img: 'assets/img/category/workplace-wellness.jpg' },
    { name: 'Preventive Medicine', img: 'assets/img/category/Preventive-medicine.jpg' },
    { name: 'Spas & Reports', img: 'assets/img/category/spas&reports.jpg' },
    { name: 'Thermal & Mineral Springs', img: 'assets/img/category/mineral-hot-springs.jpg' },
    { name: 'Wellness Tourism', img: 'assets/img/category/wellness-tourism.jpg' },
    { name: 'Wellness Lifestyle', img: 'assets/img/category/wellness-lifestyle.jpg' },
  ];
  public exploreFeature: any[] = [
    { name: 'ef-topic1', img: 'assets/img/category/explore-features-image1.jpg' },
    { name: 'ef-topic2', img: 'assets/img/category/explore-features-image2.jpg' },
    { name: 'ef-topic3', img: 'assets/img/category/explore-features-image3.jpg' },
  ];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document,
    private renderer: Renderer2,
    private elementRef: ElementRef,
    private store: Store<AppState>,
    public signUpDialogService: SignUpDialogService,
    private configurationService: ConfigurationService
  ) {}

  ngOnInit() {
    this.getExploreFeaturesPageInfo();
  }

  avatars: any = []
  async getExploreFeaturesPageInfo() {
    this.store.select('config')
    .pipe(takeUntil(this.destroy$))
    .subscribe((data) => {
      if (data && data.exploreFeature) {
        this.efData = data.exploreFeature;
        this.avatars = []
          this.avatars.push(this.efData.banner_image_url)
          this.avatars.push(this.efData.banner_image_url_2)
          console.log('scsds---------------' + JSON.stringify(this.avatars, null, 4))
        }
        // Initialize UI after view is ready
        // initSlider will be called in ngAfterViewInit
      });
    await this.configurationService.getExploreFeatures();
  }

  currentIndex = 0;
  // avatars = '1234567891234'.split('').map((x, i) => {
  //   const num = i;
  //   // const num = Math.floor(Math.random() * 1000);
  //   return {
  //     url: `https://picsum.photos/600/400/?${num}`,
  //   };
  // });

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.initTabs();
        this.initMenuHandlers();
      }, 750);
    }
  }

  private initTabs() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Initialize tabbed content
    const tabContents = this.elementRef.nativeElement.querySelectorAll('.tab_content');
    tabContents.forEach((content: HTMLElement, index: number) => {
      if (index === 0) {
        this.renderer.setStyle(content, 'display', 'block');
      } else {
        this.renderer.setStyle(content, 'display', 'none');
      }
    });

    // Tab click handlers
    const tabItems = this.elementRef.nativeElement.querySelectorAll('ul.tabs li');
    tabItems.forEach((tab: HTMLElement) => {
      this.renderer.listen(tab, 'click', (event) => {
        this.handleTabClick(tab);
      });
    });

    // Tab drawer click handlers
    const drawerHeadings = this.elementRef.nativeElement.querySelectorAll('.tab_drawer_heading');
    drawerHeadings.forEach((heading: HTMLElement) => {
      this.renderer.listen(heading, 'click', (event) => {
        this.handleDrawerClick(heading);
      });
    });

    // Set minimum height for tab container
    const tabContainer = this.elementRef.nativeElement.querySelector('.tab_container');
    const tabs = this.elementRef.nativeElement.querySelector('.tabs');
    if (tabContainer && tabs) {
      const tabsHeight = tabs.offsetHeight;
      this.renderer.setStyle(tabContainer, 'min-height', `${tabsHeight + 50}px`);
    }
  }

  private handleTabClick(clickedTab: HTMLElement) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const activeTabId = clickedTab.getAttribute('rel');
    if (!activeTabId) return;

    // Hide all tab contents
    const tabContents = this.elementRef.nativeElement.querySelectorAll('.tab_content');
    tabContents.forEach((content: HTMLElement) => {
      this.renderer.setStyle(content, 'display', 'none');
    });

    // Show active tab content with fade effect
    const activeContent = this.elementRef.nativeElement.querySelector(`#${activeTabId}`);
    if (activeContent) {
      this.renderer.setStyle(activeContent, 'opacity', '0');
      this.renderer.setStyle(activeContent, 'display', 'block');
      
      // Fade in effect
      setTimeout(() => {
        this.renderer.setStyle(activeContent, 'transition', 'opacity 0.3s ease');
        this.renderer.setStyle(activeContent, 'opacity', '1');
      }, 10);
    }

    // Update tab states
    const allTabs = this.elementRef.nativeElement.querySelectorAll('ul.tabs li');
    allTabs.forEach((tab: HTMLElement) => {
      this.renderer.removeClass(tab, 'active');
    });
    this.renderer.addClass(clickedTab, 'active');

    // Update drawer heading states
    const drawerHeadings = this.elementRef.nativeElement.querySelectorAll('.tab_drawer_heading');
    drawerHeadings.forEach((heading: HTMLElement) => {
      this.renderer.removeClass(heading, 'd_active');
      if (heading.getAttribute('rel') === activeTabId) {
        this.renderer.addClass(heading, 'd_active');
      }
    });
  }

  private handleDrawerClick(clickedDrawer: HTMLElement) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const activeTabId = clickedDrawer.getAttribute('rel');
    if (!activeTabId) return;

    // Hide all tab contents
    const tabContents = this.elementRef.nativeElement.querySelectorAll('.tab_content');
    tabContents.forEach((content: HTMLElement) => {
      this.renderer.setStyle(content, 'display', 'none');
    });

    // Show active tab content
    const activeContent = this.elementRef.nativeElement.querySelector(`#${activeTabId}`);
    if (activeContent) {
      this.renderer.setStyle(activeContent, 'opacity', '0');
      this.renderer.setStyle(activeContent, 'display', 'block');
      
      setTimeout(() => {
        this.renderer.setStyle(activeContent, 'transition', 'opacity 0.3s ease');
        this.renderer.setStyle(activeContent, 'opacity', '1');
      }, 10);
    }

    // Update drawer states
    const drawerHeadings = this.elementRef.nativeElement.querySelectorAll('.tab_drawer_heading');
    drawerHeadings.forEach((heading: HTMLElement) => {
      this.renderer.removeClass(heading, 'd_active');
    });
    this.renderer.addClass(clickedDrawer, 'd_active');

    // Update tab states
    const allTabs = this.elementRef.nativeElement.querySelectorAll('ul.tabs li');
    allTabs.forEach((tab: HTMLElement) => {
      this.renderer.removeClass(tab, 'active');
      if (tab.getAttribute('rel') === activeTabId) {
        this.renderer.addClass(tab, 'active');
      }
    });
  }

  private initMenuHandlers() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Navigation toggle handler
    const navElements = this.elementRef.nativeElement.querySelectorAll('.nav');
    navElements.forEach((nav: HTMLElement) => {
      this.renderer.listen(nav, 'click', () => {
        this.toggleNavigation(nav);
      });
    });

    // Close search handler
    const closeSearchElements = this.elementRef.nativeElement.querySelectorAll('.closeSearch');
    closeSearchElements.forEach((closeBtn: HTMLElement) => {
      this.renderer.listen(closeBtn, 'click', () => {
        this.closeSearch();
      });
    });

    // Menu toggle handlers
    this.initMenuToggleHandlers();
  }

  private toggleNavigation(navElement: HTMLElement) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const hasActiveClass = navElement.classList.contains('is-active');
    if (hasActiveClass) {
      this.renderer.removeClass(navElement, 'is-active');
    } else {
      this.renderer.addClass(navElement, 'is-active');
    }

    const navigationPart = this.elementRef.nativeElement.querySelector('.navigation-part');
    if (navigationPart) {
      const hasActive2Class = navigationPart.classList.contains('is-active2');
      if (hasActive2Class) {
        this.renderer.removeClass(navigationPart, 'is-active2');
      } else {
        this.renderer.addClass(navigationPart, 'is-active2');
      }
    }
  }

  private closeSearch() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const mobileSearch = this.elementRef.nativeElement.querySelector('.moblieSearch');
    if (mobileSearch) {
      this.renderer.removeClass(mobileSearch, 'searchfull');
    }

    const mobileView = this.elementRef.nativeElement.querySelector('.mobileview');
    if (mobileView) {
      this.renderer.removeClass(mobileView, 'search-open');
    }
  }

  private initMenuToggleHandlers() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Use event delegation for dynamic menu toggle elements
    this.renderer.listen(this.document, 'click', (event) => {
      const target = event.target as HTMLElement;
      
      // Handle closed menu toggle
      if (target.classList.contains('js-menu_toggle') && target.classList.contains('closed')) {
        event.preventDefault();
        this.openSideMenu(target);
      }
      
      // Handle opened menu toggle
      if (target.classList.contains('js-menu_toggle') && target.classList.contains('opened')) {
        event.preventDefault();
        this.closeSideMenu(target);
      }
    });
  }

  private openSideMenu(toggleElement: HTMLElement) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.renderer.removeClass(toggleElement, 'closed');
    this.renderer.addClass(toggleElement, 'opened');

    const sideMenu = this.elementRef.nativeElement.querySelector('.side_menu');
    if (sideMenu) {
      this.renderer.setStyle(sideMenu, 'left', '0px');
    }
  }

  private closeSideMenu(toggleElement: HTMLElement) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.renderer.removeClass(toggleElement, 'opened');
    this.renderer.addClass(toggleElement, 'closed');

    const sideMenu = this.elementRef.nativeElement.querySelector('.side_menu');
    if (sideMenu) {
      this.renderer.setStyle(sideMenu, 'left', '-340px');
    }

    // Handle list items animation
    const listItems = this.elementRef.nativeElement.querySelectorAll('.list_item');
    listItems.forEach((item: HTMLElement) => {
      this.renderer.setStyle(item, 'opacity', '0');
      this.renderer.setStyle(item, 'margin-left', '-20px');
    });

    const listLoad = this.elementRef.nativeElement.querySelector('.list_load');
    if (listLoad) {
      this.renderer.setStyle(listLoad, 'transition', 'height 0.3s ease');
      this.renderer.setStyle(listLoad, 'height', '0');
      this.renderer.setStyle(listLoad, 'overflow', 'hidden');
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    // Now let's also unsubscribe from the subject itself:
    this.destroy$.complete();
  }

}
