import { Button } from './Button';

type Props = { page: number; totalPages: number; hasNext: boolean; disabled?: boolean; onChange: (page: number) => void };

export function Pagination({ page, totalPages, hasNext, disabled, onChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button variant="secondary" disabled={disabled || page === 0} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page + 1} of {totalPages}
      </span>
      <Button variant="secondary" disabled={disabled || !hasNext} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
