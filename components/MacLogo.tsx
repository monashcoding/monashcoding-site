"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useAfterLoad } from "@/lib/useAfterLoad";

const MacLogo3D = dynamic(() => import("./MacLogo3D"), { ssr: false });

/** Outline of mac_logo.glb seen from the 3D logo's camera, so the two line up when they swap. */
const LOGO_VIEW_BOX = "-15.53 -20.71 31.06 41.42";

const LOGO_PATH =
  "M0.7 -6.7L3.2 -2L3.4 -1.7L3.9 -1.6L6.2 -1.6L6.6 -1.7L6.7 -1.8L6.7 -2.1L1.1 -12.4L0.9 -12.7L0.5 -13L0.3 -13.2L0 -13.2L-0.3 -13.2L-0.5 -13L-0.9 -12.7L-1.1 -12.4L-6.6 -2.1L-6.7 -1.9L-6.7 -1.7L-6.2 -1.6L-3.9 -1.6L-3.4 -1.7L-3.2 -2L0 -8Z" +
  "M1 6.3L0 8L-3.2 2L-3.4 1.7L-3.9 1.6L-6.1 1.6L-6.5 1.6L-6.7 1.8L-6.7 2.1L-1.1 12.4L-0.9 12.7L-0.6 13L-0.3 13.2L0 13.2L0.2 13.2L0.5 13L0.8 12.7L1.1 12.4L6.7 2.1L6.7 1.8L6.5 1.7L6.2 1.6L3.9 1.6L3.5 1.7L3.3 2Z";

/** Flat logo from the first paint, replaced by the 3D one once that has loaded. */
export default function MacLogo() {
  // three.js is the heaviest script on the site, so it waits for the page itself
  const afterLoad = useAfterLoad();
  const [ready3D, setReady3D] = useState(false);

  return (
    <span className="relative block h-12 w-9 lg:h-16 lg:w-12">
      <svg
        aria-hidden
        viewBox={LOGO_VIEW_BOX}
        // stays put until the 3D logo has faded in over it, so the circle is never empty
        className={`absolute inset-0 size-full fill-[#ffd700] ${ready3D ? "invisible transition-[visibility] delay-300 duration-0" : ""}`}
      >
        <path d={LOGO_PATH} />
      </svg>
      {afterLoad && <MacLogo3D className="size-full" onReady={() => setReady3D(true)} />}
    </span>
  );
}
