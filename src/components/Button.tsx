import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    icon?: ReactNode;
};

const variantClass: Record<ButtonVariant, string> = {
    primary: 'border-[#005eb8] bg-[#005eb8] text-white hover:bg-[#004b93]',
    secondary: 'border-slate-300 bg-white text-slate-800 hover:border-[#005eb8] hover:text-[#005eb8]',
    quiet: 'border-transparent bg-transparent text-slate-700 hover:bg-slate-100',
};

export function Button({ children, className = '', icon, variant = 'secondary', type = 'button', ...props }: ButtonProps) {
    return (
        <button
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60 ${variantClass[variant]} ${className}`}
            type={type}
            {...props}
        >
            {icon}
            <span>{children}</span>
        </button>
    );
}
