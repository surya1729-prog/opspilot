import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',timeout:12000});
api.interceptors.request.use(config=>{const token=localStorage.getItem('opspilot_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401){localStorage.removeItem('opspilot_token');localStorage.removeItem('opspilot_user')}return Promise.reject(e)});
export default api;
