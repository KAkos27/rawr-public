import Events from "@/components/events";
import { Suspense } from "react";

export default function Home() {
  return (
    <div>
      <Suspense fallback={<p>Esemenyek betoltese...</p>}>
        <Events />
      </Suspense>
    </div>
  );
}
