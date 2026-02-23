import GraficasDashboard from "./GraficasDashboard";
import MapeoCard from "./MapeoDashboard";
export default function Home() {

    return (
        <div className="home-container">
            <GraficasDashboard />
            <MapeoCard />
        </div>
    );
}
