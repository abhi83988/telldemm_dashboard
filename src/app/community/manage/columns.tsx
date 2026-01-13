"use client";

import { ColumnDef, RowData } from "@tanstack/react-table";
import { formatDistanceToNow } from "date-fns";
import Button from "@/components/ui/button/Button";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    onMemberCountClick?: (communityId: number) => void;
    onCommunityNameClick?: (communityId: number) => void;
    onGroupCountClick?: (communityId: number) => void;
  }
}

export type Community = {
  community_id: number;
  community_name: string;
  description: string;
  created_by: number;
  created_at: string;
  community_dp: string | null;
  is_public: number;
  max_members: number;
  total_members: number;
  group_count: number;
  creator_name: string;
};

const istFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

function safeParseDate(ts: string | null): Date | null {
  if (!ts) return null;
  return new Date(ts);
}

export const columns: ColumnDef<Community>[] = [
  {
    id: "sequential_id",
    header: "S.No",
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
  },
  {
    accessorKey: "community_id",
    header: "Community ID",
  },
  {
    accessorKey: "community_name",
    header: "Community Name",
    cell: ({ row }) => {
      const communityId = row.original.community_id;
      const communityName = row.original.community_name;
      return (
        <a
          href={`/community/${communityId}`}
          className="text-blue-500 hover:underline"
        >
          {communityName}
        </a>
      );
    },
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "creator_name",
    header: "Created By",
  },
  {
    accessorKey: "total_members",
    header: "Total Members",
    cell: ({ row, table }) => {
      const communityId = row.original.community_id;
      const totalMembers = row.original.total_members;
      const onMemberCountClick = table.options.meta?.onMemberCountClick;

      return (
        <button
          type="button"
          className="text-blue-500 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={() => onMemberCountClick?.(communityId)}
          disabled={!onMemberCountClick}
        >
          {totalMembers}
        </button>
      );
    },
  },
   {
    accessorKey: "group_count",
    header: "Group Count",
    cell: ({ row, table }) => {
      const communityId = row.original.community_id;
      const groupCount = row.original.group_count;
      const onGroupCountClick = table.options.meta?.onGroupCountClick;

      return (
        <button
          type="button"
          className="text-blue-500 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={() => onGroupCountClick?.(communityId)}
          disabled={!onGroupCountClick}
        >
          {groupCount}
        </button>
      );
    },
  },
  {
    accessorKey: "is_public",
    header: "Public",
    cell: ({ row }) => (row.original.is_public ? "Yes" : "No"),
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const d = safeParseDate(row.original.created_at);
      if (!d) return "Never";
      const relative = formatDistanceToNow(d, { addSuffix: true });
      const absoluteIST = istFormatter.format(d) + " IST";
      return (
        <div className="flex flex-col">
          <span>{relative}</span>
          <small className="text-sm text-gray-500">{absoluteIST}</small>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <Button
        size="sm"
        variant="classic"
        onClick={() =>
          alert(`Manage community ${row.original.community_id}`)
        }
      >
        Manage
      </Button>
    ),
  },
];
