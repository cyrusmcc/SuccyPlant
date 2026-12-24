// DESIGN.md §11: adds the page being read to the trail once it has rendered and has its title.
import { useEffect } from "react";
import { useLocation } from "react-router";
import { recordVisit } from "../trail-store";

export function RecordVisit() {
  const { pathname } = useLocation();
  useEffect(() => {
    const title = document.title.split(" · ")[0] ?? pathname;
    recordVisit({ path: pathname, title });
  }, [pathname]);
  return null;
}
