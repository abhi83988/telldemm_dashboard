"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  fetchCommunityDetail,
  Community,
} from "../../services/apiService";

import {
  Users,
  UserPlus,
  Image as ImageIcon,
  Shield,
  Calendar,
  Layers,
  UsersRound,
  ArrowLeft,
  Fingerprint,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { useRouter } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

export default function CommunityDetailPage() {
  const { id } = useParams();
  const [community, setCommunity] = useState<Community | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (id) loadDetail();
  }, [id]);

  const loadDetail = async () => {
    const res = await fetchCommunityDetail(Number(id));
    setCommunity(res);
  };

  if (!community)
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-pulse text-gray-400 text-lg">
          Loading community details...
        </div>
      </div>
    );

  const createdDate = new Date(community.created_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">

            <PageBreadcrumb
  pageTitle="Community Detail "
  parent={{ label: "Community", href: "/community/manage" }}
/>
      <button
  onClick={() => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/community");
    }
  }}
  className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
>
  <ArrowLeft className="h-4 w-4" />
  Back
</button>

      {/* TOP CARD */}
<div
  className="
    group relative
    bg-white/70 dark:bg-gray-900/60 
    backdrop-blur-xl 
    border border-gray-200 dark:border-gray-700 
    rounded-2xl 
    p-6 
    shadow-xl
    overflow-hidden
    transition-all duration-500
    hover:shadow-[0_10px_40px_rgba(0,0,0,0.15)]
    hover:-translate-y-1
  "
>

  {/* Animated Glow Background */}
  <div
    className="
      absolute inset-0 -z-10 
      opacity-0 group-hover:opacity-40 
      bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10
      blur-2xl 
      transition-opacity duration-700
    "
  />

  {/* Animated Border Light */}
  <div
    className="
      absolute inset-0 pointer-events-none
      rounded-2xl
      border border-transparent
      group-hover:border-blue-500/30
      transition-all duration-500
    "
  />

  <div className="flex items-center gap-6 animate-fadeIn">
    {/* COMMUNITY DP */}
    <div
      className="
        relative w-24 h-24 rounded-2xl overflow-hidden
        shadow-lg border border-white/60 dark:border-gray-700
        transition-transform duration-500 
        group-hover:scale-105
      "
    >
      <img
        src={community.community_dp || '/placeholder.png'}
        className="w-full h-full object-cover"
        alt="Community DP"
      />

      {/* subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-40"></div>
    </div>

    {/* RIGHT SIDE TEXT */}
    <div className="flex flex-col gap-1">
      {/* NAME */}
      <h1 className="
        text-3xl font-bold text-gray-900 dark:text-white 
        tracking-wide leading-snug 
        animate-slideIn
      ">
        {community.community_name}
      </h1>

{/* CREATED BY */}
<div
  className="
    flex items-center gap-2 text-gray-600 dark:text-gray-300 
    animate-fadeInSlow
  "
>
  <div
    className="
      p-1.5 rounded-lg 
      bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500
      shadow-md 
      transition-all duration-300
      group-hover:bg-purple-600 group-hover:shadow-purple-700/40
    "
  >
    <Shield size={17} className="text-white" />
  </div>

  <span className="text-sm">
    Created by{" "}
    <span className="font-semibold text-gray-900 dark:text-white">
      {community.creator_name}
    </span>
  </span>
</div>


{/* CREATED DATE */}
<div
  className="
    flex items-center gap-2 text-gray-500 dark:text-gray-400 
    mt-1 animate-fadeInSlow 
  "
  style={{ animationDelay: "0.15s" }}
>
  <div
    className="
      p-1.5 rounded-lg 
      bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500
      shadow-md 
      transition-all duration-300
      group-hover:bg-purple-600 group-hover:shadow-purple-700/50
    "
  >
    <Calendar size={15} className="text-white" />
  </div>

  <span className="text-xs">{createdDate}</span>
</div>

    </div>
    
  </div>

  {/* DESCRIPTION */}
  <p
    className="
      mt-5 text-gray-700 dark:text-gray-300 
      leading-relaxed text-[15px] animate-fadeInUp
    "
    style={{ animationDelay: "0.3s" }}
  >
    {community.description}
  </p>
</div>

      {/* STATS SECTION */}
<h2 className="mt-10 mb-5 text-2xl font-bold text-gray-900 dark:text-white tracking-wide">
  Community Overview
</h2>

<div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
  {[
    {
      label: "Max Members",
      value: community.max_members,
      icon: UsersRound,
      color: "from-blue-500 to-blue-700",
      glow: "shadow-blue-500/30",
    },
    {
      label: "Add Groups",
      value: community.can_add_groups ? "Allowed" : "No",
      icon: Layers,
      color: "from-purple-500 to-purple-700",
      glow: "shadow-purple-500/30",
    },
    {
      label: "Add Members",
      value: community.can_add_members ? "Allowed" : "No",
      icon: UserPlus,
      color: "from-emerald-500 to-emerald-700",
      glow: "shadow-emerald-500/30",
    },
    {
      label: "Edit DP",
      value: community.can_edit_dp ? "Allowed" : "No",
      icon: ImageIcon,
      color: "from-pink-500 to-rose-700",
      glow: "shadow-pink-500/30",
    },
  ].map((item, index) => (
    <div
      key={index}
      className="
        group relative
        bg-white/80 dark:bg-gray-900/60 
        backdrop-blur-xl 
        p-6 rounded-2xl 
        border border-gray-200 dark:border-gray-700 
        shadow-[0_4px_20px_rgba(0,0,0,0.04)]
        hover:shadow-[0_10px_35px_rgba(0,0,0,0.12)]
        transition-all duration-300
        flex flex-col items-center gap-4
        hover:-translate-y-1
        overflow-hidden
      "
    >

      {/* Animated Background Glow */}
      <div
        className={`
          absolute inset-0 rounded-2xl opacity-0 
          bg-gradient-to-br ${item.color} blur-2xl
          transition-opacity duration-500 
          group-hover:opacity-30
        `}
      ></div>

      {/* Icon with Glow Ring */}
      <div
        className={`
          relative p-4 rounded-2xl 
          bg-gradient-to-br ${item.color} 
          text-white shadow-md ${item.glow}
          flex items-center justify-center
          group-hover:scale-110
          transition-transform duration-300
        `}
      >
        <item.icon size={24} />
      </div>

      {/* Label */}
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 tracking-wide group-hover:text-gray-700 dark:group-hover:text-gray-200 transition">
        {item.label}
      </p>

      {/* Value Badge */}
      <span
        className="
          px-4 py-1.5 rounded-xl 
          text-sm font-semibold 
          bg-gray-100 dark:bg-gray-800 
          text-gray-900 dark:text-white
          shadow-inner 
          group-hover:bg-gray-200 dark:group-hover:bg-gray-700
          transition
        "
      >
        {item.value}
      </span>
    </div>
  ))}
</div>


      {/* MORE INFORMATION */}
<h2 
  className="
    mt-10 mb-5 text-2xl font-bold 
    text-gray-900 dark:text-white tracking-wide
    opacity-0 animate-fadeInUp
  "
>
  Additional Details
</h2>

<div
  className="
    group relative
    bg-white/80 dark:bg-gray-900/70 
    backdrop-blur-xl
    rounded-2xl
    border border-gray-200 dark:border-gray-700 
    shadow-[0_4px_20px_rgba(0,0,0,0.05)]
    hover:shadow-[0_6px_40px_rgba(0,0,0,0.12)]
    transition-all duration-500
    p-6
    overflow-hidden
    animate-fadeInSlow
  "
>

  {/* Animated gradient glow on hover */}
  <div
    className="
      absolute inset-0 opacity-0
      bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10
      blur-2xl transition-opacity duration-700
      group-hover:opacity-40
    "
  ></div>

  <div className="space-y-7 relative z-10">

    {[
      {
        label: "Public Community",
        value: community.is_public ? "Yes" : "No",
        icon: Globe,
        color: "from-emerald-500 to-emerald-700",
        glow: "shadow-emerald-500/40",
      },
      {
        label: "Firebase ID",
        value: community.firebase_community_id,
        icon: Fingerprint,
        color: "from-blue-500 to-blue-700",
        glow: "shadow-blue-500/40",
      },
    ]
      .filter((item) => item.value !== undefined)
      .map((item, index) => (
        <div
          key={index}
          className="
            flex items-center justify-between 
            py-2
            group/item
            animate-fadeInStagger
          "
          style={{ animationDelay: `${index * 120}ms` }}
        >
          {/* Left Side */}
          <div className="flex items-center gap-4">

            {/* Icon with pulse glow */}
            <div
              className={`
                p-2.5 rounded-xl 
                bg-gradient-to-br ${item.color}
                text-white
                shadow-md ${item.glow}
                group-hover/item:scale-110 
                group-hover/item:shadow-xl 
                transition-all duration-300
              `}
            >
              <item.icon size={20} />
            </div>

            {/* Label text */}
            <span 
              className="
                text-gray-700 dark:text-gray-300 
                font-medium tracking-wide
                transition-all duration-300
                group-hover/item:text-gray-900 dark:group-hover/item:text-white
              "
            >
              {item.label}
            </span>
          </div>

          {/* Badge */}
          <span
            className="
              px-3 py-1.5 rounded-lg 
              bg-gray-100 dark:bg-gray-800 
              text-gray-900 dark:text-white 
              text-sm font-semibold 
              shadow-inner
              group-hover/item:scale-105 
              transition-all duration-300
            "
          >
            {item.value}
          </span>
        </div>
      ))}

  </div>
</div>

    </div>
  );
}

/* SMALL REUSABLE COMPONENT */
function InfoItem({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-2">
      <span className="text-gray-500 dark:text-gray-400">{label}</span>
      <span className="font-medium text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}
