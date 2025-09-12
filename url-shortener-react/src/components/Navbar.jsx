import React, { useState } from "react";
import { Menu, X, Home, Info, LayoutDashboard, LogOut, UserPlus } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useStoreContext } from "../contextApi/Context";

const Navbar = () => {
  const [navbarOpen, setNavbarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { token, setToken } = useStoreContext(); // ✅ pull token from context

  const onLogOutHandler = () => {
    sessionStorage.removeItem("JWT_TOKEN");
    setToken(""); // ✅ update context
    navigate("/login");
    setNavbarOpen(false);
  };

  const isActivePath = (path) => location.pathname === path;

  const navItems = [
    { path: "/", label: "Home", icon: Home, showWhen: "always" },
    { path: "/about", label: "About", icon: Info, showWhen: "always" },
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, showWhen: "authenticated" },
  ];

  return (
    <nav className="min-h-[64px] bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 shadow-lg z-50 sticky top-0 navbar-container">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 w-full">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <button 
            onClick={() => navigate("/")}
            className="group flex items-center space-x-2 hover:scale-105 transition-transform duration-200 flex-shrink-0"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform duration-200">
              <span className="text-purple-600 font-bold text-base sm:text-lg">L</span>
            </div>
            <h1 className="font-bold text-xl sm:text-2xl lg:text-3xl text-white tracking-tight">
              Linklytics
            </h1>
          </button>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <ul className="flex items-center space-x-4 lg:space-x-6">
              {navItems.map((item) => {
                const shouldShow = item.showWhen === "always" || (item.showWhen === "authenticated" && token);
                if (!shouldShow) return null;
                return (
                  <li key={item.path}>
                    <button
                      onClick={() => navigate(item.path)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-all duration-200 hover:bg-white/10 whitespace-nowrap ${
                        isActivePath(item.path)
                          ? "text-white bg-white/20 shadow-md"
                          : "text-gray-200 hover:text-white"
                      }`}
                    >
                      <item.icon size={18} />
                      <span className="text-sm lg:text-base">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-3">
              {!token ? (
                <button 
                  onClick={() => navigate("/register")}
                  className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-3 lg:px-4 py-2 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg whitespace-nowrap"
                >
                  <UserPlus size={18} />
                  <span className="text-sm lg:text-base">Sign Up</span>
                </button>
              ) : (
                <button
                  onClick={onLogOutHandler}
                  className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-3 lg:px-4 py-2 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg whitespace-nowrap"
                >
                  <LogOut size={18} />
                  <span className="text-sm lg:text-base">Log Out</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setNavbarOpen(!navbarOpen)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors duration-200 flex-shrink-0"
            aria-label="Toggle navigation menu"
          >
            {navbarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 shadow-xl transition-all duration-300 ${
          navbarOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-3 sm:px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const shouldShow = item.showWhen === "always" || (item.showWhen === "authenticated" && token);
            if (!shouldShow) return null;
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setNavbarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-left ${
                  isActivePath(item.path)
                    ? "text-white bg-white/20 shadow-md"
                    : "text-gray-200 hover:text-white hover:bg-white/10"
                }`}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Auth */}
          <div className="pt-3 border-t border-white/20 mt-4">
            {!token ? (
              <button 
                onClick={() => { navigate("/register"); setNavbarOpen(false); }}
                className="w-full flex items-center justify-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-3 rounded-lg transition-colors duration-200 shadow-md"
              >
                <UserPlus size={20} />
                <span>Sign Up</span>
              </button>
            ) : (
              <button
                onClick={onLogOutHandler}
                className="w-full flex items-center justify-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-3 rounded-lg transition-colors duration-200 shadow-md"
              >
                <LogOut size={20} />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
