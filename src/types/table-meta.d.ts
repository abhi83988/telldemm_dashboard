/* eslint-disable @typescript-eslint/no-unused-vars */

import "@tanstack/react-table";
import { RowData } from "@tanstack/react-table";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    onMemberCountClick?: (communityId: number) => void;
    onCommunityNameClick?: (communityId: number) => void;
    onGroupCountClick?: (communityId: number) => void;
  }
}
