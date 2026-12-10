import {
  Component,
  Input,
  Output,
  EventEmitter,
  Signal,
  signal,
  computed,
} from '@angular/core';

// Reusable pagination logic

export function createPagination<T>(
  items: Signal<readonly T[]>,
  initialPageSize = 5,
) {
  const currentPage = signal(1);

  const pageSize = signal(initialPageSize);

  // Total records

  const totalItems = computed(() => items().length);

  // Total pages

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(totalItems() / pageSize())),
  );

  // Current valid page

  const activePage = computed(() => Math.min(currentPage(), totalPages()));

  // Records displayed on current page

  const paginatedItems = computed(() => {
    const start = (activePage() - 1) * pageSize();

    const end = start + pageSize();

    return items().slice(start, end);
  });

  // Change page

  function goToPage(page: number): void {
    if (Number.isInteger(page) && page >= 1 && page <= totalPages()) {
      currentPage.set(page);
    }
  }

  // Change page size

  function changePageSize(size: number): void {
    if (!Number.isInteger(size) || size <= 0) {
      return;
    }

    pageSize.set(size);

    currentPage.set(1);
  }

  // Reset pagination

  function reset(): void {
    currentPage.set(1);
  }

  return {
    pageSize: pageSize.asReadonly(),
    totalItems,
    totalPages,
    activePage,
    paginatedItems,
    goToPage,
    changePageSize,
    reset,
  };
}

// Reusable pagination component

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent {
  // Input properties

  @Input({ required: true })
  totalItems = 0;

  @Input({ required: true })
  currentPage = 1;

  @Input({ required: true })
  pageSize = 5;

  @Input()
  pageSizeOptions: number[] = [5, 10, 20, 50];

  // Output events

  @Output()
  pageChange = new EventEmitter<number>();

  @Output()
  pageSizeChange = new EventEmitter<number>();

  // Total pages

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  // Starting record

  get startRecord(): number {
    return this.totalItems === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  // Ending record

  get endRecord(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  // Display maximum five nearby page numbers

  get pageNumbers(): number[] {
    const maxVisiblePages = 5;

    const start = Math.max(
      1,
      Math.min(this.currentPage - 2, this.totalPages - maxVisiblePages + 1),
    );

    const end = Math.min(this.totalPages, start + maxVisiblePages - 1);

    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  // Emit selected page

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }

  // Previous page

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  // Next page

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  // Emit selected page size

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;

    const size = Number(select.value);

    if (this.pageSizeOptions.includes(size)) {
      this.pageSizeChange.emit(size);
    }
  }
}
