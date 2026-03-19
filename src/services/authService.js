import api from "./Api";
//Y aqui se guarda las rutas que se usan y por ejemplo loginService es lo que llevo a la vista 
//Para no tener que poner /auth/login

export const loginService    = (form)  => api.post("/auth/login", form);
export const registroService = (form)  => api.post("/auth/registro", form);
export const logoutService   = ()      => api.post("/auth/logout");