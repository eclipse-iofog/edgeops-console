import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { isWorkbenchEligible } from "@/config/navigation";

import { useWorkbench } from "./useWorkbench";
import { getTabNavigateTarget } from "./workbenchRouteSync";

const DASHBOARD_PATH = "/dashboard";

/** Syncs hash navigation with workbench tabs (open/focus, active tab URL). */
export default function WorkbenchRouteBridge() {
  const location = useLocation();
  const locationRef = useRef(location);
  locationRef.current = location;
  const navigate = useNavigate();
  // useNavigate returns a new function after every location change. Read it
  // through a ref so a URL change alone never re-runs the tab -> URL sync,
  // which would send the browser back to the previous tab (deep link bug).
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const { tabs, activeTabId, openTab } = useWorkbench();

  useEffect(() => {
    if (!isWorkbenchEligible(location.pathname)) {
      return;
    }

    openTab({
      path: location.pathname,
      search: location.search,
    });
  }, [location.pathname, location.search, openTab]);

  useEffect(() => {
    const activeTab = tabs.find((tab) => tab.id === activeTabId);

    if (!activeTab) {
      // Fall back to Overview only when the address bar names no workbench
      // page; otherwise the first effect is already opening that page.
      if (
        tabs.length === 0 &&
        !isWorkbenchEligible(locationRef.current.pathname)
      ) {
        openTab({ path: DASHBOARD_PATH });
      }
      return;
    }

    if (!isWorkbenchEligible(activeTab.path)) {
      return;
    }

    const target = getTabNavigateTarget(activeTab, locationRef.current);
    if (target) {
      navigateRef.current(target);
    }
  }, [activeTabId, tabs, openTab]);

  return null;
}
