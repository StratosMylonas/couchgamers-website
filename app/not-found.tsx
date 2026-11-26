import Link from "next/link";

export default function RootNotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="kicker">404</p>
      <h1 className="text-3xl font-black">Η σελίδα δεν βρέθηκε</h1>
      <Link href="/" className="btn btn-primary">
        Αρχική
      </Link>
    </main>
  );
}
