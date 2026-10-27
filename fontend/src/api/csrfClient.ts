
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

const csrfClient = axios.create({
  // baseURL: "http://localhost:8000",
  baseURL: BACKEND_URL,  
  withCredentials: true,
  withXSRFToken: true,
});

export default csrfClient;
