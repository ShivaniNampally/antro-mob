import { AxiosInstance } from "axios";

export default (httpClient: AxiosInstance) => {
  httpClient.interceptors.response.use(
    async (response) => {
      return response;
    },
    async (error) => {
      return error;
    }
  );
};
