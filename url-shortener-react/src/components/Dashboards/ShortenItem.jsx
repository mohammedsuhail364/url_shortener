import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import CopyToClipboard from "react-copy-to-clipboard";
import { FaExternalLinkAlt, FaRegCalendarAlt, FaLink } from "react-icons/fa";
import { IoCopy } from "react-icons/io5";
import { LiaCheckSolid } from "react-icons/lia";
import { MdAnalytics, MdOutlineAdsClick } from "react-icons/md";
import api from "../../api/api";
import { Link, useNavigate } from "react-router-dom";
import { Hourglass } from "react-loader-spinner";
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

  const analyticsHandler = (shortUrl) => {
    if (!analyticToggle) {
      setSelectedUrl(shortUrl);
    }
    setAnalyticToggle(!analyticToggle);
  };

  const fetchMyShortUrl = async () => {
    setLoader(true);
    try {
      // console.log(selectedUrl,"selectedUrl");
      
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
          <CopyToClipboard
            onCopy={() => setIsCopied(true)}
            text={`${
              import.meta.env.VITE_REACT_FRONT_END_URL + "/s/" + `${shortUrl}`
            }`}
          >
            <button className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition">
              {isCopied ? "Copied" : "Copy"}
              {isCopied ? (
                <LiaCheckSolid className="text-md" />
              ) : (
                <IoCopy className="text-md" />
              )}
            </button>
          </CopyToClipboard>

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
              <div className="flex flex-col items-center gap-2">
                <Hourglass
                  visible={true}
                  height="50"
                  width="50"
                  ariaLabel="hourglass-loading"
                  colors={["#306cce", "#72a1ed"]}
                />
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
