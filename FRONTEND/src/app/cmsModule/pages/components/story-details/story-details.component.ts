import { Component, HostListener, Input } from '@angular/core';
import { CmsService } from '../../../services/cms/cms.service';
import { ActivatedRoute } from '@angular/router';
import { StoryCardsConfig } from '../../../interface/story-cards/story-cards';

@Component({
  selector: 'app-story-details',
  standalone: false,
  templateUrl: './story-details.component.html',
  styleUrl: './story-details.component.scss'
})
export class StoryDetailsComponent {
  @Input() body !: StoryCardsConfig;
  isFloatingFixed :boolean= false;
  storyDetails: any;
  relatedstory : any[] =[]
  
  constructor(private _cmsService: CmsService, public _activeRoute : ActivatedRoute) {}
  ngOnInit(): void {
    // Subscribe to route params to get category and slug
    this._activeRoute.params.subscribe(params => {
      const slug = params['url_slug'] ?? '';
      this.getPageData("stories",  slug);
    });

  }
  getPageData(endpoint: string,slug?: string) {
    let req: any = {
      "customPopulate": "nested",
      "customDepth": "10",
      "filters[slug][$eq]": slug
    }; 
    this._cmsService.getCMSPageData(endpoint, req).subscribe({
      next: (res: any) => {
        this.relatedstory = res.data;
        this.storyDetails = res.data[0];
        console.log('All stories:', res.data);
      },
      error: (error: any) => {
        console.error(`Error fetching data from ${endpoint}:`, error);
        throw error;
      },
    }); 
  }
  @HostListener('window:scroll', [])
  onWindowScroll() {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;

    const distanceFromBottom = docHeight - (scrollY + winHeight);

    // Add floatingFixed if > 400px scroll, remove if within 200px of bottom
    if (scrollY > 175 && distanceFromBottom > 200) {
      this.isFloatingFixed = true;
    } else {
      this.isFloatingFixed = false;
    }
  }
  cards = [
    {
      image: 'https://source.unsplash.com/400x300/?yoga,wellness',
      category: 'Mental Wellness | Sensory Experiences',
      title: 'Eye Yoga for Digital Fatigue: Boost Vision and Mental Clarity',
      author: 'Sarah Michelson',
      description: 'Eye yoga offers a natural way to relieve digital eye strain and support mental relaxation...',
      likes: 0,
      comments: 0
    },
    {
      image: 'https://source.unsplash.com/400x300/?brain,health',
      category: 'Mental Wellness | Brain Boosting',
      title: 'Unlock Your Brain’s Potential: Nutraceuticals and Botanicals',
      author: 'Edgar Hunt',
      description: 'Discover how nutraceuticals and botanicals can naturally enhance cognitive function...',
      likes: 1,
      comments: 0
    },
    {
      image: 'https://source.unsplash.com/400x300/?family,wellness',
      category: 'Wellness Lifestyle Homes',
      title: 'Wellness Lifestyle Homes: Transformative Designs',
      author: 'Edgar Hunt',
      description: 'Integrating health and well-being into the core of modern architecture...',
      likes: 2,
      comments: 3
    }
  ];
}
