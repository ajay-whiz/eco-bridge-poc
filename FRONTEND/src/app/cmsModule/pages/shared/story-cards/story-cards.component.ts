import { Component, Input } from '@angular/core';
import { StoryCardsConfig } from '../../../interface/story-cards/story-cards';

@Component({
  selector: 'app-story-cards',
  templateUrl: './story-cards.component.html',
  styleUrl: './story-cards.component.scss',
  standalone: false
})
export class StoryCardsComponent {
  @Input() body !: StoryCardsConfig[];

  currentPage = 1;

  onPageChange(page: number) {
    this.currentPage = page;
    console.log('Selected page:', page);
    // fetch API data for new page here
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
