import type { ReactNode } from 'react';

type NoticeProps = {
    children: ReactNode;
    tone?: 'info' | 'warning' | 'success';
    title?: string;
};

const toneClass = {
    info: 'border-sky-200 bg-sky-50 text-slate-900',
    warning: 'border-amber-300 bg-amber-50 text-slate-950',
    success: 'border-emerald-200 bg-emerald-50 text-slate-950',
};

export function Notice({ children, title, tone = 'info' }: NoticeProps) {
    return (
        <div className={`rounded-lg border p-4 text-sm leading-6 ${toneClass[tone]}`}>
            {title && <p className="mb-1 font-bold">{title}</p>}
            <div>{children}</div>
        </div>
    );
}
