import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-5 py-12">
      <h1 className="text-heading">Log in to the dashboard</h1>
      <LoginForm />
    </main>
  );
}
