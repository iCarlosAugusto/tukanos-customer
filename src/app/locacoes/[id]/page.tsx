import type { Metadata } from "next";
import { Suspense } from "react";
import RentalDetail from "./RentalDetail";

export const metadata: Metadata = { title: "Sua locação" };

export default function RentalPage() {
  return (
    <Suspense>
      <RentalDetail />
    </Suspense>
  );
}
