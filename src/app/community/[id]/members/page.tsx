"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { DataTable } from "@/components/ui/data-table/data-table";
import {
  fetchCommunityMembers,
  CommunityMember,
} from "../../../services/apiService";

import { Row } from "@tanstack/react-table";

type TableMember = {
  id: number;
  community_id: number;
  user_id: number;
  role_id: number;
  role_name: string;
  joined_at: string;
  is_active: number;
  removed_at: string | null;
  name: string;
  email: string;
  member_id?: number;
  member_dp?: string | null;
};

export default function CommunityMembersPage() {
  const params = useParams();
  const router = useRouter();
  const communityId = parseInt(params.id as string, 10);

  const [members, setMembers] = useState<TableMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [communityName, setCommunityName] = useState<string | null>(null);
  const [communityDp, setCommunityDp] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadMembers = async () => {
      setLoading(true);
      try {
        const response = await fetchCommunityMembers(communityId, 1, 15);

        if (!cancelled) {
          setCommunityName(response.communityInfo.community_name);
          setCommunityDp(response.communityInfo.community_dp);
        }

        const mapped: TableMember[] = response.members.map(
          (m: CommunityMember) => ({
            id: m.member_id,
            community_id: response.communityInfo.community_id,
            user_id: m.user_id,
            role_id: m.role_id,
            role_name: m.role_name,
            joined_at: m.joined_at,
            is_active: m.is_active,
            removed_at: m.removed_at,
            name: m.name,
            email: m.email,
            member_id: m.member_id,
            member_dp: m.member_dp,
          })
        );

        if (!cancelled) setMembers(mapped);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Failed to fetch community members.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (!Number.isNaN(communityId)) loadMembers();
    else setError("Invalid community id");

    return () => {
      cancelled = true;
    };
  }, [communityId]);

  // ⭐ FIXED: Removed ALL "any"
  const columns = [
    {
      id: "sno",
      header: "S.No",
      cell: ({ row }: { row: Row<TableMember> }) => row.index + 1,
    },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "user_id", header: "User ID" },
    { accessorKey: "role_id", header: "Role ID" },
    { accessorKey: "role_name", header: "Role" },

    {
      accessorKey: "joined_at",
      header: "Joined At",
      cell: ({ row }: { row: Row<TableMember> }) =>
        row.original.joined_at
          ? new Date(row.original.joined_at).toLocaleString()
          : "—",
    },

    {
      accessorKey: "is_active",
      header: "Active",
      cell: ({ row }: { row: Row<TableMember> }) =>
        row.original.is_active ? "Yes" : "No",
    },

    {
      accessorKey: "member_id",
      header: "Member ID",
    },

    {
      accessorKey: "member_dp",
      header: "MEMBER DP",
      cell: ({ row }: { row: Row<TableMember> }) => (
        <div className="h-10 w-10 relative rounded-full overflow-hidden aspect-square">
          {row.original.member_dp ? (
            <Image
              src={row.original.member_dp}
              alt="DP"
              fill
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gray-200" />
          )}
        </div>
      ),
    },

    { accessorKey: "removed_at", header: "Removed At" },
  ];

  return (
    <div>
      <PageBreadcrumb
        pageTitle="Community Members"
        parent={{ label: "Communities", href: "/community/manage" }}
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

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">

        {/* TOP BLOCK */}
        <div className="mb-6 flex items-center gap-3">
          {communityDp ? (
            <Image
              src={communityDp}
              alt="Community DP"
              width={64}
              height={64}
              className="rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-lg font-semibold">
              {communityName?.slice(0, 2).toUpperCase() ?? "CM"}
            </div>
          )}

          <div>
            <div className="text-lg dark:text-white font-medium">
              {communityName ?? `Community #${communityId}`}
            </div>
            <div className="text-sm text-gray-500">
              {members.length} member(s)
            </div>
          </div>
        </div>

        {/* TABLE CONTENT */}
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <DataTable columns={columns} data={members} />
        )}
      </div>
    </div>
  );
}
