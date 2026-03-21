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

// Roles
export const getRoles   = ()         => api.get("/roles");
export const createRol  = (data)     => api.post("/roles", data);
export const updateRol  = (id, data) => api.put(`/roles/${id}`, data);
export const deleteRol  = (id)       => api.delete(`/roles/${id}`);

//modulo
export const getModulos   = ()         => api.get("/modulos");

//permisos
export const getPermisos   = ()         => api.get("/permisos");
export const createPermiso  = (data)     => api.post("/permisos", data);
export const updatePermiso  = (id, data) => api.put(`/permisos/${id}`, data);
export const deletePermiso  = (id)       => api.delete(`/permisos/${id}`);