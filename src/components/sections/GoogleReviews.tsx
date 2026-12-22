"use client";
import { useEffect } from "react";
import { useAfterLoad } from "@/lib/useAfterLoad";

export default function GoogleReviews() {
  // Fetch the Elfsight script after the page has loaded, not during it.
  const ready = useAfterLoad();

  useEffect(() => {
    if (!ready) return;
    const script = document.createElement("script");
    script.src = "https://static.elfsight.com/platform/platform.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [ready]);

  return (
    <section className="py-16 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <div
          className="elfsight-app-040cee19-5018-4e26-81d6-da76f7e2875f"
          data-elfsight-app-lazy
        />
      </div>
    </section>
  );
}
