"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeClosed, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { applyFieldErrors, getApiError, getErrorMessage } from "@/lib/errors";

import { useLogin } from "../hooks";
import { loginSchema, type LoginInput } from "../schemas";
// import { GoogleAuthSection } from "./google-button";
import {
  DEMO_CREDENTIALS_EVENT,
  type DemoCredentialSelection,
} from "./demo-credentials-dropdown";
import GoogleLoginComponent from "./GoogleLogin";
import { useEffect, useState } from "react";
import { FieldSeparator } from "@/components/ui/field";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const login = useLogin();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  useEffect(() => {
    const handleDemoCredentials = (event: Event) => {
      const customEvent = event as CustomEvent<DemoCredentialSelection>;
      if (!customEvent.detail) return;
      const { email, password } = customEvent.detail;
      form.clearErrors("root");
      form.setValue("email", email, { shouldValidate: true, shouldDirty: true });
      form.setValue("password", password, { shouldValidate: true, shouldDirty: true });
    };

    window.addEventListener(DEMO_CREDENTIALS_EVENT, handleDemoCredentials);
    return () => {
      window.removeEventListener(DEMO_CREDENTIALS_EVENT, handleDemoCredentials);
    };
  }, [form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await login.mutateAsync({ values, next });
    } catch (err) {
      if (applyFieldErrors(err, form.setError, ["email", "password"])) return;
      const e = getApiError(err);
      form.setError("root", {
        message: e.status === 401 ? "Incorrect email or password." : getErrorMessage(err),
      });
    }
  });

  const registerHref = next ? `/register?next=${encodeURIComponent(next)}` : "/register";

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
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" placeholder="you@company.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type={showPassword ? "text" : "password"} autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        /> */}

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
          disabled={form.formState.isSubmitting || googlePending || login.isPending}
        >
          {(form.formState.isSubmitting || googlePending || login.isPending) && (
            <Loader2 className="animate-spin" />
          )}
          Log in
        </Button>
        <FieldSeparator>Or</FieldSeparator>

        <GoogleLoginComponent
          next={next}
          onPendingChange={setGooglePending}
        />
        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href={registerHref} className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </Form>
  );
}
