import type { AftercareResult, AppointmentSummaryResult, AssistPayload, AssistResult, CareSummaryResult, TranslateResult } from '../types/assist';

// The client keeps the UI independent from the transport layer. Today this is Vite middleware;
// later it can become a hosted API without touching feature components.
export async function requestAssist(payload: AssistPayload): Promise<AssistResult> {
    const response = await fetch('/api/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`Assist request failed with status ${response.status}`);
    }

    const body = (await response.json()) as { data?: AssistResult };
    if (!body.data) {
        throw new Error('Assist response did not include data.');
    }

    return body.data;
}

export function isTranslateResult(result: AssistResult | null): result is TranslateResult {
    return Boolean(result && 'englishText' in result);
}

export function isCareSummaryResult(result: AssistResult | null): result is CareSummaryResult {
    return Boolean(result && 'suggestedNextStep' in result);
}

export function isAppointmentSummaryResult(result: AssistResult | null): result is AppointmentSummaryResult {
    return Boolean(result && 'aftercareActions' in result);
}

export function isAftercareResult(result: AssistResult | null): result is AftercareResult {
    return Boolean(result && 'medicationSchedule' in result);
}
