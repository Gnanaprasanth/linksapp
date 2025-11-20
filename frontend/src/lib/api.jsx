import axios from "axios";

const API = import.meta.env.VITE_API || "";

const client = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
  timeout: 8000,
});

export default client;
