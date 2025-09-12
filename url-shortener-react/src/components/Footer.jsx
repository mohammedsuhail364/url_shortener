import React from "react";
import { Facebook, Twitter, Instagram, Linkedin, Heart } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook", hoverColor: "hover:text-blue-400" },
    { icon: Twitter, href: "#", label: "Twitter", hoverColor: "hover:text-sky-400" },
    { icon: Instagram, href: "#", label: "Instagram", hoverColor: "hover:text-pink-400" },
    { icon: Linkedin, href: "#", label: "LinkedIn", hoverColor: "hover:text-blue-300" }
  ];

  return (
    <footer className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 text-white">
      <div className="container mx-auto px-6 lg:px-14 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Company Info */}
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-3 mb-2">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-bold text-lg">L</span>
              </div>
              <h2 className="text-3xl font-bold">Linklytics</h2>
            </div>
            <p className="text-gray-200">Simplifying URL shortening for efficient sharing</p>
          </div>

          {/* Copyright */}
          <div className="flex items-center space-x-2 text-gray-200">
            <span>&copy; {currentYear} Linklytics. All rights reserved.</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline items-center">
              Made with <Heart size={16} className="text-red-400 mx-1" />
            </span>
          </div>

          {/* Social Links */}
          <div className="flex space-x-4">
            {socialLinks.map((social, index) => (
              <a
                key={index}
                href={social.href}
                aria-label={social.label}
                className={`p-2 rounded-lg bg-white/10 text-gray-200 ${social.hoverColor} hover:bg-white/20 transition-all duration-200 hover:scale-110`}
              >
                <social.icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;