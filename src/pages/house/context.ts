import { useOutletContext } from "react-router";
import type { House, Member } from "@/lib/house/types";

export interface HouseOutletContext {
  code: string;
  house: House;
  activeMember: Member;
}

export function useHouseContext() {
  return useOutletContext<HouseOutletContext>();
}
