import { createContext, useContext, useState, useCallback } from 'react';

const PlanContext = createContext(null);

export function PlanProvider({ children }) {
    const [plan, setPlan] = useState(() => {
        const stored = localStorage.getItem('plan');
        return stored ? JSON.parse(stored) : null;
    });

    const inicializarPlan = useCallback((planData) => {
        localStorage.setItem('plan', JSON.stringify(planData));
        setPlan(planData);
    }, []);

    const limpiarPlan = () => {
        localStorage.removeItem('plan');
        setPlan(null);
    };

    // Verifica si una feature boolean está habilitada
    const hasFeature = (key) => {
        if (!plan?.features) return false;
        return plan.features[key] === 'true';
    };

    // Obtiene el límite numérico de una feature
    const getLimit = (key) => {
        if (!plan?.features) return 0;
        return parseInt(plan.features[key] ?? '0');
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

export function usePlan() {
    const context = useContext(PlanContext);
    if (!context) throw new Error('usePlan debe usarse dentro de PlanProvider');
    return context;
}
