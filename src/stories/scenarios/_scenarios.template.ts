/* stories/scenarios/_scenarios.template.ts
 * Copy this file to <domain>.scenarios.ts and adjust types/actions.
 */

export type Id = string | number;

export type BaseScenarioConfig = {
    // common knobs for scenario behavior
    delayMs?: number;
    shouldError?: boolean;
    errorMessage?: string;
};

export function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

/**
 * Create a scenario actions object using overrides.
 * - Keeps a stable interface across scenarios.
 * - Encourages catalog-based reuse.
 */
export function createScenarioActions<TActions extends object>(
    base: TActions,
    overrides: Partial<TActions>
): TActions {
    return { ...base, ...overrides };
}

/**
 * Optional helper to wrap an async function with delay/error.
 */
export function withNetworkSim<TArgs extends unknown[], TResult>(
    fn: (...args: TArgs) => Promise<TResult>,
    cfg: BaseScenarioConfig
) {
    return async (...args: TArgs) => {
        if (cfg.delayMs) await sleep(cfg.delayMs);
        if (cfg.shouldError) {
            throw new Error(cfg.errorMessage || "Scenario error");
        }
        return fn(...args);
    };
}
