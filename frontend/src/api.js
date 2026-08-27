import axios from 'axios';
export const api=axios.create({baseURL:'',timeout:18000,headers:{'Content-Type':'application/json'}});
export async function getInfo(){return (await api.get('/api/info')).data}
export async function health(){return (await api.get('/api/health')).data}
export async function ask(payload){return (await api.post('/api/query',payload)).data}
export async function diagnose(file,crop,language){const fd=new FormData();fd.append('file',file);fd.append('crop',crop||'');fd.append('language',language||'en-IN');return (await api.post('/api/diagnose',fd,{headers:{'Content-Type':'multipart/form-data'}})).data}
