"use client";

import React, { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { DataTable } from "@/components/ui/data-table/data-table";
import { columns, Community } from "./columns";
import { fetchCommunities } from "../../services/apiService";
import { useRouter } from "next/navigation";

export default function CommunityTablePage() {
  const router = useRouter();
  const [data, setData] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadCommunities = async () => {
      setLoading(true);
      try {
        const response = await fetchCommunities(1, 10);

        const mapped: Community[] = response.communities.map((c) => ({
          community_id: c.community_id,
          community_name: c.community_name,
          description: c.description,
          created_by: c.created_by,
          created_at: c.created_at,
          community_dp: c.community_dp,
          is_public: c.is_public,
          max_members: c.max_members,
          total_members: c.total_members ?? 0,
          group_count: c.group_count ?? 0,
          creator_name: c.creator_name,
        }));

        if (!cancelled) setData(mapped);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Failed to fetch communities.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCommunities();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleMemberCountClick = (communityId: number) => {
    router.push(`/community/${communityId}/members`);
  };
  const handleGroupCountClick = (communityId: number) => {
    router.push(`/community/${communityId}/groups`);
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Communities" />

      <div className="min-h-screen rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mx-auto w-full max-w-[1440px]">
          <h3 className="mb-4 font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
            Communities
          </h3>

          {loading ? (
            <p>Loading...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <DataTable
              columns={columns}
              data={data}
              onMemberCountClick={handleMemberCountClick}
              onGroupCountClick={handleGroupCountClick}
            />
          )}
        </div>
      </div>
    </div>
  );
}
