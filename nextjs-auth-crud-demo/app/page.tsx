import { redirect } from "next/navigation";
import { getAuthUser } from "@/utils/auth";

export default async function HomePage() {
  const user = await getAuthUser();

  if (user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
