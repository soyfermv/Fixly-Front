import api from "./Api";
//Y aqui se guarda las rutas que se usan y por ejemplo loginService es lo que llevo a la vista 
//Para no tener que poner /auth/login


//Login-Registro
export const loginService    = (form)  => api.post("/auth/login", form);
export const registroService = (form)  => api.post("/auth/registro", form);
export const logoutService   = ()      => api.post("/auth/logout");


//Fraccionamiento
export const getFraccionamiento  = ()     => api.get("/fraccionamiento");
export const updateFraccionamiento = (data) => api.put("/fraccionamiento", data);