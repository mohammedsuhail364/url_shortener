import { useQuery } from "@tanstack/react-query";
import api from "../api/api";

export const useFetchTotalClicks = (token, onError) => {
  return useQuery({
    queryKey: ["url-totalclick", token, "2024-01-01", "2024-12-31"], // include token + params
    queryFn: async () => {
      const response = await api.get(
        "/api/urls/totalClicks?startDate=2024-01-01&endDate=2024-12-31",
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`, // use dynamic token
          },
        }
      );
      return response.data; // <-- adjust this depending on backend response
    },
    select: (data) => {
      // if backend returns {data: {...}}, keep data.data
      const convertToArray = Object.keys(data).map((key) => ({
        clickDate: key,
        count: data[key],
      }));
      return convertToArray;
    },
    onError,
    staleTime: 5000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
};
export const useFetchMyShortUrls = (token, onError) => {
  return useQuery({
    queryKey: ["my-shortenurls", token], // include token + params
    queryFn: async () => {
      const response = await api.get("/api/urls/myurls", {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`, // use dynamic token
        },
      });
      console.log(response.data,"iewjs");
      
      return response.data; // <-- adjust this depending on backend response
    },
    select: (data) => {
      // if backend returns {data: {...}}, keep data.data
      
      
      const sortedArray = data.sort(
        (a, b) => new Date(b.createdDate) - new Date(a.createdDate)
      );
      return sortedArray;
    },
    onError,
    staleTime: 5000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
};
