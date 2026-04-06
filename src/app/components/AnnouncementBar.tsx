import { useState } from "react";
import { X } from "lucide-react";
import { useOfferings } from "../context/OfferingsContext";

export function AnnouncementBar() {
  const { activeAnnouncement } = useOfferings();
  const [dismissed, setDismissed] = useState(false);

  if (!activeAnnouncement || dismissed) return null;

  const colors = {
    success: "bg-green-600 text-white",
    info: "bg-blue-600 text-white",
    warning: "bg-amber-500 text-white",
  };

  return (
    <div className={`${colors[activeAnnouncement.type]} py-2 px-4 text-center text-sm relative`}>
      <span>{activeAnnouncement.message}</span>
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-80 hover:opacity-100 transition-opacity"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
