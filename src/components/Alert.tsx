import type { ReactNode } from 'react';

type Props = { tone: 'error' | 'success' | 'info'; title?: string; children: ReactNode; action?: ReactNode };

export function Alert({ tone, title, children, action }: Props) {
  return (
    <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <div>
        {title && <strong className="alert-title">{title}</strong>}
        <div>{children}</div>
      </div>
      {action}
    </div>
  );
}
