import axios from "axios";

const BASE = "http://127.0.0.1:8000";

export const getUrls = () => axios.get(`${BASE}/api/urls`).then(r => r.data);

export const createUrl = (data) => axios.post(`${BASE}/api/shorten`, data).then(r => r.data);

export const deleteUrl = (code) => axios.delete(`${BASE}/api/urls/${code}`);

export const deleteRule = (ruleId) => axios.delete(`${BASE}/api/rules/${ruleId}`);
