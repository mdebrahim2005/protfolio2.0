"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { RecordForm } from "./record-form";

const fields = [
  { name: "email", label: "Email", type: "email", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

export function LoginForm() {
  const router = useRouter();

  async function logIn(values) {
    await api("POST", "/auth/login", values);
    router.replace("/admin");
  }

  return <RecordForm fields={fields} saveLabel="Log in" onSave={logIn} />;
}
