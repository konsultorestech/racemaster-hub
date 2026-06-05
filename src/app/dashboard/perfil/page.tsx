import { redirect } from "next/navigation";
import { ensureOrganizerForCurrentUser } from "@/lib/actions/organizer";
import ProfileForm from "./profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const organizer = await ensureOrganizerForCurrentUser();
  if (!organizer) redirect("/sign-in");

  return <ProfileForm organizer={organizer} />;
}
