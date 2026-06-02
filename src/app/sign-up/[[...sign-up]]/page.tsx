import { SignUp } from "@clerk/nextjs";

// Misma idea que sign-in: catch-all para que Clerk gestione su flujo interno.
export default function SignUpPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <SignUp />
    </div>
  );
}
