import type { ReactNode } from 'react';
import { productPrinciples } from '../data/copy';

type AppShellProps = {
    children: ReactNode;
    sidebar: ReactNode;
};

export function AppShell({ children, sidebar }: AppShellProps) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#005eb8]">NHS access prototype</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-normal text-slate-950">NHS Access Companion</h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                            A post-hackathon MVP for helping digitally excluded patients prepare, understand, and keep care instructions.
                        </p>
                    </div>
                    <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                        {productPrinciples.map((principle) => (
                            <span key={principle} className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                                {principle}
                            </span>
                        ))}
                    </div>
                </div>
            </header>
            <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
                <aside className="lg:sticky lg:top-6 lg:self-start">{sidebar}</aside>
                <div className="space-y-6">{children}</div>
            </main>
        </div>
    );
}
