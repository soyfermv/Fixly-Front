// src/components/FeatureGate.jsx
import { usePlan } from '../context/PlanContext';

const FeatureGate = ({ feature, limite, actual, children, fallback = null, showLocked = false }) => {
    const { hasFeature, withinLimit } = usePlan();

    // Feature booleana
    if (feature) {
        if (!hasFeature(feature)) {
            return showLocked ? <LockedFeature /> : fallback;
        }
    }

    // Feature de límite
    if (limite !== undefined && actual !== undefined) {
        if (!withinLimit(limite, actual)) {
            return showLocked ? <LockedFeature /> : fallback;
        }
    }

    return children;
};

const LockedFeature = () => (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-400 rounded-lg border border-dashed border-gray-300 text-sm cursor-not-allowed">
        <span>🔒</span>
        <span>Disponible en un plan superior</span>
    </div>
);

export default FeatureGate;