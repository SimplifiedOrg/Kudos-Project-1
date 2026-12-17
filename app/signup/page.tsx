import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import Shell from "@/components/Shell";
import SignUpForm from "@/components/SignUpForm";
import { canSwitchUser } from "@/lib/session";

export default function SignUpPage() {
  // Kudos has no log-in, so signing up only works on your own computer.
  if (!canSwitchUser) notFound();

  return (
    <Shell>
      <PageHeader title="Sign up" />
      <SignUpForm />
    </Shell>
  );
}
