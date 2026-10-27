import { useState, useCallback } from 'react';

import { PlanContext } from './usePlan';
import { readPlan, savePlan } from '../Utils/planStorage';

export function PlanProvider({ children }) {
    const [plan, setPlan] = useState(() => {
        return readPlan(localStorage);
    });

    const inicializarPlan = useCallback((planData) => {
        setPlan(savePlan(localStorage, planData));
    }, []);

    const limpiarPlan = () => {
        savePlan(localStorage, null);
        setPlan(null);
    };

    // Verifica si una feature boolean está habilitada
    const hasFeature = (key) => {
        if (!plan?.features) return false;
        return plan.features[key] === 'true' || plan.features[key] === true;
    };

    // Obtiene el límite numérico de una feature
    const getLimit = (key) => {
        if (!plan?.features) return 0;
        const limit = Number.parseInt(plan.features[key] ?? '0', 10);
        return Number.isFinite(limit) ? limit : 0;
    };

    // Verifica si un valor actual está dentro del límite
    const withinLimit = (key, actual) => {
        const limite = getLimit(key);
        return limite === -1 || actual < limite;
    };

    const esPro      = () => plan?.slug === 'pro';
    const esEstandar = () => plan?.slug === 'estandar' || esPro();
    const esGratis   = () => plan?.slug === 'gratis';

    return (
        <PlanContext.Provider value={{
            plan,
            inicializarPlan,
            limpiarPlan,
            hasFeature,
            getLimit,
            withinLimit,
            esPro,
            esEstandar,
            esGratis,
        }}>
            {children}
        </PlanContext.Provider>
    );
}
