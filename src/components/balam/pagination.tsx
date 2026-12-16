"use client";
import p from "./pagination.module.css";

export function Pagination({ page, pages, total, size, onChange, label }: { page: number; pages: number; total: number; size: number; onChange(page: number): void; label: string }) {
  if (pages < 2) return null;
  return <nav className={p.pagination} aria-label={label}>
    <span role="status" aria-live="polite">{(page - 1) * size + 1}–{Math.min(page * size,total)} de {total} servicios · Página {page} de {pages}</span>
    <div><button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>Anterior</button><button type="button" disabled={page === pages} onClick={() => onChange(page + 1)}>Siguiente</button></div>
  </nav>;
}
