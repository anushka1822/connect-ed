import { SignInButton, SignOutButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 gap-4">
      <h1 className="text-2xl font-bold">Phase 2 Verification</h1>

      <SignedOut>
        <p>You are logged out.</p>
        <div className="bg-blue-500 text-white px-4 py-2 rounded">
          <SignInButton />
        </div>
      </SignedOut>

      <SignedIn>
        <p>You are logged in!</p>
        <UserButton />
        <div className="mt-4 bg-red-500 text-white px-4 py-2 rounded">
          <SignOutButton />
        </div>
      </SignedIn>
    </main>
  );
}