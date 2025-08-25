// src/layouts/Layout.jsx
import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import Sidebar from "../components/Sidebar"; // your Sidebar component
import { Menu, X } from "lucide-react"; // icons only
import { SignIn, useUser } from "@clerk/clerk-react";


const Layout = () => {
  const navigate = useNavigate();
  const [sidebar, setSidebar] = useState(false);
  const {user} = useUser();

  return user ? (
    <div className="flex flex-col items-start justify-start h-screen">
      {/* Navbar */}
      <nav className="w-full px-8 h-14 flex items-center justify-between bg-white shadow">
        <img
          src={assets.logo}
          alt="logo"
          onClick={() => navigate("/")}
          className="cursor-pointer"
        />
        {sidebar ? (
          <X
            onClick={() => setSidebar(false)}
            className="w-6 h-6 text-gray-600 sm:hidden cursor-pointer"
          />
        ) : (
          <Menu
            onClick={() => setSidebar(true)}
            className="w-6 h-6 text-gray-600 sm:hidden cursor-pointer"
          />
        )}
      </nav>

      {/* Main layout (subtract navbar height) */}
      <div className="flex-1 w-full flex h-[calc(100vh-56px)]">
        <Sidebar sidebar={sidebar} setSidebar={setSidebar} />

        <div className="flex-1 bg-[#F4F7F8] overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  ):
  (
    <div className="flex items-center justify-center h-screen">
         <SignIn />
    </div>
  )
}

export default Layout;
