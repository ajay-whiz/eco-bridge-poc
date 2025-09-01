import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PaginationConfig } from '../../../interface/pagination.interface';

@Component({
  selector: 'app-pagination',
  standalone: false,
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  @Input() config: PaginationConfig = { totalPages: 1, currentPage: 1 };
  @Output() pageChange = new EventEmitter<number>();

  get pages(): number[] {
    return Array.from({ length: this.config.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.config.totalPages) {
      this.pageChange.emit(page);
    }
  }
}
