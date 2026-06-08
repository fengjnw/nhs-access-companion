import type { ReactNode } from 'react';

type PanelProps = {
    children: ReactNode;
    title?: string;
    eyebrow?: string;
    actions?: ReactNode;
    className?: string;
};

export function Panel({ actions, children, className = '', eyebrow, title }: PanelProps) {
    return (
        <section className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
            {(eyebrow || title || actions) && (
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#005eb8]">{eyebrow}</p>}
                        {title && <h2 className="mt-1 text-xl font-bold text-slate-950">{title}</h2>}
                    </div>
                    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
                </div>
            )}
            {children}
        </section>
    );
}
