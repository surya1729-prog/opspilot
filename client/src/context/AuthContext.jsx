import {useEffect,useState} from 'react';
import api from '../services/api';
import {AuthContext} from './auth-context';
function readStoredUser(){if(!localStorage.getItem('opspilot_token'))return null;try{return JSON.parse(localStorage.getItem('opspilot_user'))}catch{return null}}
export function AuthProvider({children}){
  const [user,setUser]=useState(readStoredUser);
  const [loading,setLoading]=useState(()=>Boolean(localStorage.getItem('opspilot_token'))&&!readStoredUser());
  useEffect(()=>{
    if(!localStorage.getItem('opspilot_token'))return undefined;
    const controller=new AbortController();
    api.get('/auth/me',{signal:controller.signal})
      .then(response=>setUser(response.data.user))
      .catch(error=>{
        if(controller.signal.aborted)return;
        if(error.response?.status===401){localStorage.removeItem('opspilot_token');localStorage.removeItem('opspilot_user');setUser(null)}
      })
      .finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return ()=>controller.abort();
  },[]);
  const storeSession=(response)=>{localStorage.setItem('opspilot_token',response.data.token);localStorage.setItem('opspilot_user',JSON.stringify(response.data.user));setUser(response.data.user);return response.data};
  const login=async(data)=>storeSession(await api.post('/auth/login',data));
  const register=async(data)=>storeSession(await api.post('/auth/register',data));
  const logout=()=>{localStorage.removeItem('opspilot_token');localStorage.removeItem('opspilot_user');setUser(null)};
  return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>
}
