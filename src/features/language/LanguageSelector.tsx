import { languageLabels, supportedLanguages } from '../../data/languages';
import type { Language } from '../../types/journey';

type LanguageSelectorProps = {
    language: Language;
    onChange: (language: Language) => void;
};

export function LanguageSelector({ language, onChange }: LanguageSelectorProps) {
    return (
        <label className="block text-sm font-semibold text-slate-800">
            Preferred language
            <select
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base focus:border-[#005eb8] focus:outline-none focus:ring-4 focus:ring-sky-100"
                value={language}
                onChange={(event) => onChange(event.target.value as Language)}
            >
                {supportedLanguages.map((item) => (
                    <option key={item} value={item}>
                        {languageLabels[item]}
                    </option>
                ))}
            </select>
        </label>
    );
}
