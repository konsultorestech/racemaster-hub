import { SignIn } from "@clerk/nextjs";

// Ruta catch-all: el [[...sign-in]] permite que Clerk navegue por sus
// sub-rutas internas (verificacion de email, MFA, etc.) sin romperse.
export default function SignInPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <SignIn />
    </div>
  );
}
