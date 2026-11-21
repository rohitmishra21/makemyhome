import { redirect } from "next/navigation";

// Auth/project checks will decide this later (sign-in → create project → dashboard).
export default function Home() {
  redirect("/dashboard");
}
