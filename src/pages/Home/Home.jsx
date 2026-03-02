import GraficasDashboard from "./GraficasDashboard";
import MapeoCard from "./MapeoDashboard";
export default function Home() {

    return (
        <div className="bg-white rounded-xl shadow-md p-6">
            <GraficasDashboard />
            <MapeoCard />
        </div>
    );
}
