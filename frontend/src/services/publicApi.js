import axios from 'axios';
import { appConfig } from '../config/appConfig';

const publicApi = axios.create({
  baseURL: appConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

export default publicApi;
