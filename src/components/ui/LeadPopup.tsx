"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

/* Only the trigger lives in the initial bundle. The modal (form, zod schema,
   react-hook-form, animations) is downloaded the first time it opens. */
const LeadPopupModal = dynamic(() => import("./LeadPopupModal"), {
  ssr: false,
});

export default function LeadPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const exitTriggered = useRef(false);

  // Registered once; the exit flag is a ref so the effect never restarts.
  useEffect(() => {
    const open = () => {
      setMounted(true);
      setIsOpen(true);
      sessionStorage.setItem("popupShown", "true");
    };

    // Fetch the modal code during idle time so it opens without a delay.
    const preload = setTimeout(() => import("./LeadPopupModal"), 2500);

    const entryTimer = setTimeout(() => {
      if (!sessionStorage.getItem("popupShown")) open();
    }, 4000);

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY < 20 && !exitTriggered.current) {
        exitTriggered.current = true;
        open();
      }
    };
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearTimeout(preload);
      clearTimeout(entryTimer);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  if (!mounted) return null;
  return <LeadPopupModal isOpen={isOpen} onClose={() => setIsOpen(false)} />;
}
