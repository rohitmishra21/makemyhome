import { GoogleIcon } from "@/features/auth/components/google-icon";

/**
 * "Or continue with" divider + Google button, shared by Sign In and Create Account.
 * Google sign-in is wired to Auth.js in the authentication phase.
 */
export function SocialSignIn() {
  return (
    <>
      <div className="relative my-3 short:my-2 tall:my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="h-px w-full bg-surface-container-high" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface-container-lowest px-4 text-label-caps tracking-widest text-outline uppercase">
            Or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-surface-container-low px-4 py-3 text-label-md text-on-surface transition-colors hover:bg-surface-container"
      >
        <GoogleIcon className="size-4" />
        Continue with Google
      </button>
    </>
  );
}
