import { redirect } from "next/navigation";

export const metadata = {
  title: "Review your workload — Meterwise",
  description: "Check the workload details before continuing.",
};

export default function ReviewPage() {
  redirect("/calculator");
}
