import type { ReactNode } from 'react';

type AppShellProps = {
    children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
    return (
        <div className="min-h-screen bg-[#dbeafe] px-3 py-4 text-slate-900 sm:px-6 sm:py-8">
            <main className="mx-auto max-w-[430px]">
                <div className="rounded-[2.5rem] bg-slate-950 p-2 shadow-2xl shadow-slate-900/25">
                    <div className="overflow-hidden rounded-[2rem] bg-slate-50">
                        <div className="flex h-7 items-center justify-center bg-white">
                            <div className="h-1.5 w-20 rounded-full bg-slate-900" />
                        </div>
                        <div className="h-[calc(100vh-5rem)] min-h-[720px] overflow-y-auto bg-slate-50">
                            {children}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
