import axios from "axios";

export const cybersoftApi = axios.create({
  baseURL: "https://movienew.cybersoft.edu.vn/api/",
});

cybersoftApi.interceptors.request.use((config) => {
  // const userAdmin = localStorage.getItem("USER_ADMIN");
  const authStorage = localStorage.getItem("auth-storage");
  let accessToken = "";

  // if (userAdmin) {
  //   try {
  //     const data = JSON.parse(userAdmin);
  //     accessToken = data.accessToken || "";
  //   } catch {
  //     accessToken = "";
  //   }
  // }
  if (authStorage) {
    try {
      const data = JSON.parse(authStorage);
      accessToken = data?.state?.accessToken || "";
    } catch {
      accessToken = "";
    }
  }

  config.headers.set(
    "TokenCybersoft",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJCb290Y2FtcCA5NCIsIkhldEhhblN0cmluZyI6IjEzLzAxLzIwMjciLCJIZXRIYW5UaW1lIjoiMTc5OTc5ODQwMDAwMCIsIm5iZiI6MTc3MjY0MzYwMCwiZXhwIjoxNzk5OTQ2MDAwfQ.fXnFWdTzELVYga9S7pakEljJsvLiA3qz1XvvVCzlxkI",
  );

  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});

export const CYBERSOFT_MA_NHOM = "GP01";
