import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Logo from "../assets/logo/logo.png";
import IconAdmin from "../assets/Carpeta-icons/icon-admin.png";
import IconFinanzas from "../assets/Carpeta-icons/icon-finanzas.png";
import IconFraccionamientos from "../assets/Carpeta-icons/icon-fraccionamiento.png";
import IconOperacion from "../assets/Carpeta-icons/icon-operacion.png";
import Iconreportes from "../assets/Carpeta-icons/icon-reportes.png";




const DashboardLayout = ({ children, titulo }) => {
    return (
        <div className="d-flex min-vh-100" style={{ backgroundColor: "#f4f6f9" }}>

            {/* SIDEBAR */}
            <div
                className="bg-fixly-dark text-white d-flex flex-column align-items-center py-4"
                style={{ width: "80px" }}
            >
                <div className="mb-5"><img src={Logo} alt="Fixly Logo" style={{ width: "80px" }} />
                </div>
                <div className="d-flex flex-column gap-4">
                    <img
                        src={IconAdmin}
                        alt="Administración"
                        style={{ width: "45px", marginRight: "10px" }}
                    />

                    <img
                        src={IconFraccionamientos}
                        alt="Administración"
                        style={{ width: "45px", marginRight: "10px" }}
                    />
                    <img
                        src={IconOperacion}
                        alt="Administración"
                        style={{ width: "45px", marginRight: "10px" }}
                    />
                    <img
                        src={Iconreportes}
                        alt="Administración"
                        style={{ width: "45px", marginRight: "10px" }}
                    />
                    <img
                        src={IconFinanzas}
                        alt="Administración"
                        style={{ width: "45px", marginRight: "10px" }}
                    />
                </div>
            </div>

            {/* CONTENIDO */}
            <div className="flex-fill d-flex flex-column">

                {/* TOPBAR */}
                <div
                    className="bg-white px-4 d-flex justify-content-between align-items-center shadow-sm"
                    style={{ height: "65px" }}
                >
                    <div className="fw-semibold text-dark">
                        Dashboard / {titulo}
                    </div>

                    <div className="d-flex align-items-center gap-3">

                        <div className="input-group input-group-sm" style={{ width: "220px" }}>
                            <span className="input-group-text bg-light border-0">
                                <i className="bi bi-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-0 bg-light"
                                placeholder="Buscar..."
                            />
                        </div>

                        <i className="bi bi-bell fs-5 text-secondary"></i>

                        <img
                            src="https://i.pravatar.cc/40"
                            alt="avatar"
                            className="rounded-circle"
                            width="35"
                            height="35"
                        />
                    </div>
                </div>

                {/* ÁREA PRINCIPAL */}
                <div className="flex-fill p-4">
                    <div
                        className="shadow-sm"
                        style={{
                            backgroundColor: "#e9ecef",
                            borderRadius: "25px",
                            width: "100%",
                            minHeight: "100%"
                        }}
                    >
                        <div className="p-4 h-100">
                            {children}
                        </div>
                    </div>
                </div>


            </div>
        </div>
    );
};

export default DashboardLayout;
