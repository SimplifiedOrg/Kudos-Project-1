import BioBox from "@/components/BioBox";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import PageHeader from "@/components/PageHeader";
import Shell from "@/components/Shell";
import { getUser } from "@/lib/data";
import { canSwitchUser, getMe } from "@/lib/session";
import type { User } from "@/lib/types";

export default async function SettingsPage() {
  const me = await getMe();
  const user: User | null = await getUser(me.handle);

  return (
    <Shell>
      <PageHeader title="Settings" />
      <section className="border-b border-stone-200 px-5 py-5">
        <h2 className="mb-3 font-semibold">Bio</h2>
        <BioBox bio={user?.bio ?? ""} />
      </section>
      {canSwitchUser && (
        <section className="px-5 py-5">
          <h2 className="font-semibold">Account</h2>
          <p className="mb-3 text-sm text-stone-500">
            {me.handle === "you"
              ? "Switch to another member to delete their account."
              : `Delete @${me.handle}, and sign back in as you.`}
          </p>
          <DeleteAccountButton disabled={me.handle === "you"} />
        </section>
      )}
    </Shell>
  );
}
