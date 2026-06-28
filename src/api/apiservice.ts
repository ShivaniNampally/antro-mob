import axios from "axios";
import Config from "react-native-config";
import { store } from "../redux/store";
import { handleTokenExpiry, resetNavigationFlow } from "../utils/functions";

export const URL = Config.URL;

class ApiService {
  axiosOptions = {
    timeout: 300000,
    withCredentials: true,
  };

  static axiosApiInstance = axios.create();

  constructor() {
    axios.interceptors.request.use((config) => {
      return config;
    });
    ApiService.axiosApiInstance.interceptors.response.use(
      (response) => {
        return response;
      },
      async function (error) {
        let originalRequest = error.config;
        if (error.response.status == 401) {
          originalRequest._retry = true;
          // resetNavigationFlow();
          handleTokenExpiry();
        }
        if (error.response.status === 403)
          if (originalRequest._retry) {
            // handleTokenExpiry();
            resetNavigationFlow();
          }

        return Promise.reject(error);
      }
    );
  }
  getRequestHeaders = (data: {
    payLoad?: any;
    endPoint?: string;
    withCredentials?: boolean;
  }) => {
    const headerWithToken =
      data.withCredentials !== undefined
        ? data.withCredentials
        : this.axiosOptions.withCredentials;
    const authorization = {
      Authorization: "Bearer " + `${store.getState().login.access}`,
    };
    if (headerWithToken) {
      return Object.assign(
        { Accept: "application/json", "Content-Type": "application/json" },
        authorization
      );
    } else {
      return Object.assign({
        Accept: "application/json",
        "Content-Type": "application/json",
      });
    }
  };

  post = (data: {
    payload: any;
    endPoint: string;
    withCredentials?: boolean;
  }) => {
    const payLoadData =
      data.payload instanceof FormData
        ? data.payload
        : JSON.stringify(data.payload);
    return ApiService.axiosApiInstance.post(data.endPoint, payLoadData, {
      timeout: this.axiosOptions.timeout,
      baseURL: URL,
      headers: this.getRequestHeaders(data),
    });
  };

  postUrlEncoded = (data: {
    payload: any;
    endPoint: string;
    withCredentials?: boolean;
  }) => {
    if (!data.withCredentials) {
      return this.post(data);
    } else {
      const authorization = {
        Authorization: "Bearer " + `${store.getState().login.access}`,
      };
      const formDataEncoded = Object.keys(data.payload)
        .map(
          (key) =>
            encodeURIComponent(key) + "=" + JSON.stringify(data.payload[key])
        )
        .join("&");
      return axios.post(data.endPoint, formDataEncoded, {
        timeout: this.axiosOptions.timeout,
        baseURL: URL,
        headers: Object.assign(
          { "Content-Type": "application/x-www-form-urlencoded" },
          authorization
        ),
      });
    }
  };

  get = (data: { endPoint: string; withCredentials?: boolean }) => {
    return ApiService.axiosApiInstance.get(data.endPoint, {
      baseURL: URL,
      timeout: this.axiosOptions.timeout,
      headers: this.getRequestHeaders(data),
    });
  };

  put = (data: {
    payLoad: any;
    endPoint: string;
    headerType?: string;
    withCredentials?: boolean;
  }) => {
    let payLoadData =
      data.payLoad instanceof FormData
        ? data.payLoad
        : JSON.stringify(data.payLoad);
    return ApiService.axiosApiInstance.put(data.endPoint, payLoadData, {
      timeout: this.axiosOptions.timeout,
      baseURL: URL,
      headers: this.getRequestHeaders(data),
    });
  };

  delete = (data: {
    payload: any;
    endPoint: string;
    withCredentials?: boolean;
  }) => {
    return ApiService.axiosApiInstance.delete(data.endPoint, {
      timeout: this.axiosOptions.timeout,
      baseURL: URL,
      headers: this.getRequestHeaders(data),
      data: data.payload,
    });
  };

  patch = (data: {
    payload: any;
    endPoint: string;
    withCredentials?: boolean;
  }) => {
    const payLoadData =
      data.payload instanceof FormData
        ? data.payload
        : JSON.stringify(data.payload);
    return ApiService.axiosApiInstance.patch(data.endPoint, payLoadData, {
      timeout: this.axiosOptions.timeout,
      baseURL: URL,
      headers: this.getRequestHeaders(data),
    });
  };
}

export const apiService = new ApiService();
