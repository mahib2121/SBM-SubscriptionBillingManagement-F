"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeClosed, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { applyFieldErrors, getApiError, getErrorMessage } from "@/lib/errors";

import { useRegister } from "../hooks";
import { registerSchema, type RegisterInput } from "../schemas";
// import { GoogleAuthSection } from "./google-button";
import { FieldSeparator } from "@/components/ui/field";
import GoogleLoginComponent from "./GoogleLogin";
import { useState } from "react";

export function RegisterForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const register = useRegister();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", phone: "" },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await register.mutateAsync({ values, next });
    } catch (err) {
      if (applyFieldErrors(err, form.setError, ["name", "email", "password", "phone"])) return;
      const e = getApiError(err);
      if (e.status === 409) {
        form.setError("email", { message: "An account with this email already exists." });
        return;
      }
      form.setError("root", { message: getErrorMessage(err) });
    }
  });

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        {/* <GoogleAuthSection /> */}
        {form.formState.errors.root?.message && (
          <div role="alert" className="rounded-md border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger">
            {form.formState.errors.root.message}
          </div>
        )}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full name</FormLabel>
              <FormControl>
                <Input autoComplete="name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Work email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" placeholder="you@company.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="pr-10"
                    {...field}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeClosed className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting || googlePending || register.isPending}
        >
          {(form.formState.isSubmitting || googlePending || register.isPending) && (
            <Loader2 className="animate-spin" />
          )}
          Create account
        </Button>
        <FieldSeparator>Or</FieldSeparator>

        <GoogleLoginComponent
          next={next}
          onPendingChange={setGooglePending}
        />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={loginHref} className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </Form>
  );
}
