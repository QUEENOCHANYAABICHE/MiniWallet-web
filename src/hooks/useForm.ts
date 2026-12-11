import { useCallback, useState, type FormEvent } from 'react';
import type { FieldError } from '../api/client';

export type Errors<T> = Partial<Record<keyof T, string>>;

/**
 * Minimal controlled-form state. Client-side errors are shown once a field has been touched or a
 * submit was attempted. Field errors returned by the server can be merged in with
 * {@link setServerErrors}, so the server stays the source of truth for validation.
 */
export function useForm<T extends Record<string, string>>(initial: T, validate: (values: T) => Errors<T>) {
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrorsState] = useState<Errors<T>>({});

  const clientErrors = validate(values);
  const visibleErrors: Errors<T> = {};
  for (const name of Object.keys(values) as (keyof T)[]) {
    const error = serverErrors[name] ?? ((submitted || touched[name]) ? clientErrors[name] : undefined);
    if (error) visibleErrors[name] = error;
  }

  const setValue = useCallback((name: keyof T, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setServerErrorsState((current) => ({ ...current, [name]: undefined }));
  }, []);

  const touch = useCallback((name: keyof T) => setTouched((current) => ({ ...current, [name]: true })), []);

  const handleSubmit = (onValid: (values: T) => void) => (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.values(clientErrors).some(Boolean)) return;
    onValid(values);
  };

  const setServerErrors = useCallback(
    (errors: FieldError[]) => {
      const mapped: Errors<T> = {};
      for (const { field, message } of errors) {
        if (field in initial) mapped[field as keyof T] = `${capitalize(message)}`;
      }
      setServerErrorsState(mapped);
    },
    [initial],
  );

  const reset = useCallback(() => {
    setValues(initial);
    setTouched({});
    setSubmitted(false);
    setServerErrorsState({});
  }, [initial]);

  return { values, errors: visibleErrors, setValue, touch, handleSubmit, setServerErrors, reset };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
