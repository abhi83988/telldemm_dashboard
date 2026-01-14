"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { DataTable } from "@/components/ui/data-table/data-table";
import {
  fetchCommunityGroups,
  CommunityGroup,
} from "../../../services/apiService";

import { Row } from "@tanstack/react-table";

type TableGroup = {
  id: number;
  group_id: number;
  group_name: string;
  member_count: number;
  firebase_group_id: string;
  added_at: string;
  delete_status: number;
  group_dp: string | null;
  group_created_at: string;
  deleted_at: string | null;
  community_group_id: number;
};

export default function CommunityGroupsPage() {
  const params = useParams();
  const router = useRouter();
  const communityId = parseInt(params.id as string, 10);

  const [groups, setGroups] = useState<TableGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [communityDp, setCommunityDp] = useState<string | null>(null);
  const [communityName, setCommunityName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadGroups = async () => {
      try {
        setLoading(true);

        const response = await fetchCommunityGroups(communityId, 1, 15);

        if (!cancelled) {
          setCommunityName(response.communityInfo.community_name);
          setCommunityDp(response.communityInfo.community_dp);
        }

        const mapped: TableGroup[] = response.groups.map(
          (g: CommunityGroup) => ({
            id: g.community_group_id,
            group_id: g.group_id,
            group_name: g.group_name,
            member_count: g.member_count,
            firebase_group_id: g.firebase_group_id,
            added_at: g.added_at,
            delete_status: g.delete_status,
            group_dp: g.group_dp,
            group_created_at: g.group_created_at,
            deleted_at: g.deleted_at,
            community_group_id: g.community_group_id,
          })
        );

        if (!cancelled) setGroups(mapped);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Failed to fetch community groups.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (!Number.isNaN(communityId)) loadGroups();
    else setError("Invalid community id");

    return () => {
      cancelled = true;
    };
  }, [communityId]);

  const columns = [
    {
      id: "sno",
      header: "S.No",
      cell: ({ row }: { row: Row<TableGroup> }) => row.index + 1,
    },
    { accessorKey: "group_name", header: "Group Name" },
    { accessorKey: "group_id", header: "Group ID" },
    { accessorKey: "member_count", header: "Members Count" },
    { accessorKey: "firebase_group_id", header: "Firebase Group ID" },
    { accessorKey: "group_created_at", header: "Group Created At" },
    { accessorKey: "deleted_at", header: "Deleted At" },
    { accessorKey: "community_group_id", header: "Community Group ID" },

    {
      accessorKey: "added_at",
      header: "Added At",
      cell: ({ row }: { row: Row<TableGroup> }) =>
        row.original.added_at
          ? new Date(row.original.added_at).toLocaleString()
          : "—",
    },

    {
      accessorKey: "delete_status",
      header: "Delete Status",
      cell: ({ row }: { row: Row<TableGroup> }) =>
        row.original.delete_status ? "Deleted" : "Active",
    },

    {
      accessorKey: "group_dp",
      header: "GROUP DP",
      cell: ({ row }: { row: Row<TableGroup> }) => (
        <div className="h-10 w-10 relative rounded-full overflow-hidden aspect-square">
          {row.original.group_dp ? (
            <Image
              src={row.original.group_dp}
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
  ];

  return (
    <div>
      <PageBreadcrumb
        pageTitle="Community Groups"
        parent={{ label: "Communities", href: "/community/manage" }}
      />

      <button
        onClick={() =>
          window.history.length > 1
            ? router.back()
            : router.push("/community")
        }
        className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6 flex items-center gap-4">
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
              {groups.length} group(s)
            </div>
          </div>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <DataTable columns={columns} data={groups} />
        )}
      </div>
    </div>
  );
}
