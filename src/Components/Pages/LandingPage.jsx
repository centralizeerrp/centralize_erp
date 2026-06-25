/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/immutability */
/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */

import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import WAHROBOTLANDING from "../../Icons/WAH2 - Copy.png";
import SelfAssesmentIcon from "../../Icons/self_reflecticon.png";
import RankAndFileIcon from "../../Icons/evalutationicon.png";
import SupervisorIcon from "../../Icons/evalutationicon.png";
import { ClipboardList, ShieldCheck, UserRound } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  const handleSelfEvaluationClick = () => {
    navigate("/self-evaluation");
  };

  const handleRankFileEvaluationClick = () => {
    navigate("/evaluation");
  };

  const handleSupervisorEvaluationClick = () => {
    navigate("/supervisor-form");
  };

  return (
    <div className="pt-10 pb-20 w-full  relative overflow-hidden flex flex-col items-center justify-center font-sans border-t border-gray-200">
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-50 rounded-full blur-[120px] opacity-60" />

      <div className="max-w-7xl w-full px-6 md:px-12 lg:px-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        <div className="lg:col-span-7 flex flex-col justify-center animate-fadeInLeft">
          <div className="relative bg-white rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-gray-100">
            <div className="mb-8 text-center lg:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 leading-tight">
                Hi, I am <span className="text-[#0099FF]">JuWAHn!</span>
              </h1>
              <p className="text-gray-500 text-lg md:text-xl mt-3 font-medium">
                How can I assist you today?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-8">
              {" "}
              {/* Rank & File Card */}{" "}
              <button
                onClick={handleRankFileEvaluationClick}
                className="group relative overflow-hidden bg-gradient-to-br from-[#0099FF] to-[#007ACC] rounded-[2.5rem] p-8 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-blue-200 flex flex-col items-center justify-between min-h-[220px]"
              >
                {" "}
                <div className="z-10 text-center">
                  {" "}
                  <div className="bg-white/20 p-4 rounded-2xl mb-4 inline-block backdrop-blur-sm group-hover:scale-110 transition-transform">
                    {" "}
                    <ClipboardList size={40} className="text-white" />{" "}
                  </div>{" "}
                  <span className="block text-white text-lg font-black leading-tight">
                    {" "}
                    Rank & File
                    <br />
                    Evaluation{" "}
                  </span>{" "}
                </div>{" "}
                {/* Decorative background circle */}{" "}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />{" "}
              </button>{" "}
              {/* Supervisory Card */}{" "}
              <button
                onClick={handleSupervisorEvaluationClick}
                className="group relative overflow-hidden bg-gradient-to-br from-[#0099FF] to-[#007ACC] rounded-[2.5rem] p-8 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-blue-200 flex flex-col items-center justify-between min-h-[220px]"
              >
                {" "}
                <div className="z-10 text-center">
                  {" "}
                  <div className="bg-white/20 p-4 rounded-2xl mb-4 inline-block backdrop-blur-sm group-hover:scale-110 transition-transform">
                    {" "}
                    <ShieldCheck size={40} className="text-white" />{" "}
                  </div>{" "}
                  <span className="block text-white text-lg font-black leading-tight">
                    {" "}
                    Supervisory
                    <br />
                    Evaluation{" "}
                  </span>{" "}
                </div>{" "}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />{" "}
              </button>{" "}
              {/* Self Evaluation Card */}{" "}
              <button
                onClick={handleSelfEvaluationClick}
                className="group relative overflow-hidden bg-gradient-to-br from-[#4B1B78] to-[#361358] rounded-[2.5rem] p-8 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:shadow-purple-200 flex flex-col items-center justify-between min-h-[220px]"
              >
                {" "}
                <div className="z-10 text-center">
                  {" "}
                  <div className="bg-white/20 p-4 rounded-2xl mb-4 inline-block backdrop-blur-sm group-hover:scale-110 transition-transform">
                    {" "}
                    <UserRound size={40} className="text-white" />{" "}
                  </div>{" "}
                  <span className="block text-white text-lg font-black leading-tight">
                    {" "}
                    Self
                    <br />
                    Assessment{" "}
                  </span>{" "}
                </div>{" "}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />{" "}
              </button>{" "}
            </div>

            <div className="hidden lg:block absolute right-[-15px] top-1/2 -translate-y-1/2">
              <div className="w-10 h-10 bg-white rotate-45 border-t border-r border-gray-100"></div>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-5 justify-center lg:justify-end items-end h-full relative">
          <img
            src={WAHROBOTLANDING}
            alt="JuWAHn Robot"
            className="w-[250px] md:w-[400px] lg:w-[100%] max-w-none lg:max-w-[700px] object-contain object-bottom animate-float lg:translate-x-12"
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-20px) scale(1.02);
          }
        }
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-fadeInLeft {
          animation: fadeInLeft 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
