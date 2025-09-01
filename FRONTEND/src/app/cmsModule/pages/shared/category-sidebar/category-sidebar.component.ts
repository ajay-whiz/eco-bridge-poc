import { Component } from '@angular/core';

interface Category {
  label: string;
  slug: string;
  url: string;
  children?: Category[];
}

@Component({
  selector: 'app-category-sidebar',
  standalone:false,
  templateUrl: './category-sidebar.component.html',
  styleUrl: './category-sidebar.component.scss'
})
export class CategorySidebarComponent {
  isOpen = false;
  activeCategory = 'latest';

  categories: Category[] = [
    {
      label: 'Latest',
      slug: 'latest',
      url: '/magazine',
      children: [
        { label: 'Energy Efficiency', slug: 'energy-efficiency', url: '/magazine/category/energy-efficiency' },
        { label: 'Smart Homes', slug: 'smart-homes', url: '/magazine/category/smart-homes' },
        { label: 'Sustainability', slug: 'sustainability', url: '/magazine/category/sustainability' },
        { label: 'Home Automation', slug: 'home-automation', url: '/magazine/category/home-automation' },
        { label: 'Green Building', slug: 'green-building', url: '/magazine/category/green-building' },
      ]
    },
    { label: 'Featured', slug: 'feature', url: '/magazine/featured' },
    { label: 'Popular', slug: 'popular', url: '/magazine/popular-stories' },
    { label: 'Trending Now', slug: 'trending', url: '/magazine/trending-stories' },
  ];

  toggleDropdown(category: Category) {
    if (category.children) {
      this.isOpen = !this.isOpen;
    }
    this.activeCategory = category.slug;
  }

  setClass(slug: string) {
    this.activeCategory = slug;
  }
}