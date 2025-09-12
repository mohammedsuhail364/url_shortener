import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { FaExternalLinkAlt, FaRegCalendarAlt } from "react-icons/fa";
import { IoCopy } from "react-icons/io5";
import { LiaCheckSolid } from "react-icons/lia";
import { MdAnalytics, MdOutlineAdsClick } from "react-icons/md";
import api from "../../api/api";
import { Link, useNavigate } from "react-router-dom";
import Graph from "./Graph";
import { useStoreContext } from "../../contextApi/Context";

const ShortenItem = ({ originalUrl, shortUrl, clickCount, createdDate }) => {
  const { token } = useStoreContext();
  const navigate = useNavigate();
  const [isCopied, setIsCopied] = useState(false);
  const [analyticToggle, setAnalyticToggle] = useState(false);
  const [loader, setLoader] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState("");
  const [analyticsData, setAnalyticsData] = useState([]);

  const subDomain = import.meta.env.VITE_REACT_FRONT_END_URL.replace(
    /^https?:\/\//,
    ""
  );

  // 📌 Copy handler (native Clipboard API)
  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // reset after 2s
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  const analyticsHandler = (shortUrl) => {
    if (!analyticToggle) {
      setSelectedUrl(shortUrl);
    }
    setAnalyticToggle(!analyticToggle);
  };

  const fetchMyShortUrl = async () => {
    setLoader(true);
    try {
      const { data } = await api.get(
        `/api/urls/analytics/${selectedUrl}?startDate=2024-01-01T00:00:00&endDate=2025-12-31T23:59:59`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: "Bearer " + token,
          },
        }
      );
      setAnalyticsData(data);
      setSelectedUrl("");
    } catch (error) {
      navigate("/error");
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (selectedUrl) {
      fetchMyShortUrl();
    }
  }, [selectedUrl]);

  return (
    <div className="bg-white shadow-md border border-slate-200 px-6 py-5 rounded-2xl transition-all duration-200 hover:shadow-lg">
      {/* Top section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Short URL */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Link
              target="_blank"
              className="text-lg font-semibold text-blue-600 hover:underline"
              to={
                import.meta.env.VITE_REACT_FRONT_END_URL +
                "/s/" +
                `${shortUrl}`
              }
            >
              {subDomain + "/s/" + `${shortUrl}`}
            </Link>
            <FaExternalLinkAlt className="text-blue-600 text-sm" />
          </div>
          <span className="truncate text-slate-600 text-sm">{originalUrl}</span>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() =>
              handleCopy(
                import.meta.env.VITE_REACT_FRONT_END_URL + "/s/" + `${shortUrl}`
              )
            }
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
          >
            {isCopied ? "Copied" : "Copy"}
            {isCopied ? (
              <LiaCheckSolid className="text-md" />
            ) : (
              <IoCopy className="text-md" />
            )}
          </button>

          <button
            onClick={() => analyticsHandler(shortUrl)}
            className="flex items-center gap-2 bg-rose-600 text-white px-4 py-2 rounded-lg shadow hover:bg-rose-700 transition"
          >
            Analytics
            <MdAnalytics className="text-md" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-6 sm:gap-10 mt-5">
        <div className="flex items-center gap-2 text-green-700 font-semibold">
          <MdOutlineAdsClick className="text-xl" />
          <span className="text-lg">{clickCount}</span>
          <span className="text-sm">
            {clickCount === 0 || clickCount === 1 ? "Click" : "Clicks"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <FaRegCalendarAlt />
          <span className="text-sm">
            {dayjs(createdDate).format("MMM DD, YYYY")}
          </span>
        </div>
      </div>

      {/* Analytics Graph */}
      <div
        className={`transition-all duration-300 overflow-hidden ${
          analyticToggle ? "max-h-[500px] mt-6" : "max-h-0"
        }`}
      >
        <div className="border-t border-slate-200 pt-6">
          {loader ? (
            <div className="min-h-[250px] flex justify-center items-center">
              {/* Simple loader (CSS animation) */}
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-600">Loading Analytics...</p>
              </div>
            </div>
          ) : (
            <>
              {analyticsData.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[250px] text-center">
                  <h1 className="text-slate-800 font-bold text-lg mb-1">
                    No Data For This Time Period
                  </h1>
                  <p className="text-slate-600 text-sm max-w-md">
                    Share your short link to view where your engagements are
                    coming from.
                  </p>
                </div>
              ) : (
                <Graph graphData={analyticsData} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShortenItem;
