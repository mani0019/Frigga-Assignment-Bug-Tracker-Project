import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3350' })

API.interceptors.request.use((req) => {
    try {
        const profile = JSON.parse(localStorage.getItem('profile'));
        if (profile?.token) {
            req.headers.Authorization = `Bearer ${profile.token}`;
        }
    } catch {
        // ignore a corrupted profile entry
    }
    return req;
});

export const fetchBugs = () => API.get('/bugs');
export const createBug = (newBug) => API.post('/bugs', newBug);
export const updateBug = (id, updatedBug) => API.patch(`/bugs/${id}`, updatedBug);
export const deleteBug = (id) => API.delete(`/bugs/${id}`);
export const resolveBug = (id) => API.patch(`/bugs/${id}/isResolved`);
export const devRespond = (id, devResponse) => API.patch(`/bugs/${id}/devRespond`, devResponse);

export const signin = (userObject) => API.post('/user/signin', userObject);
export const signup = (userObject) => API.post('/user/signup', userObject);
export const fetchDevs = () => API.get('/user/dev');
