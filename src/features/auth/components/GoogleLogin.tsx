"use client";

import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useEffect } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { useGoogleOAuth } from "../hooks";

interface GoogleLoginComponentProps {
  next?: string | null;
  onPendingChange: (pending: boolean) => void;
}

export default function GoogleLoginComponent({
  next,
  onPendingChange,
}: GoogleLoginComponentProps) {
  const { mutate: googleLogin, isPending: googlePending } = useGoogleOAuth();

  useEffect(() => {
    onPendingChange(googlePending);
  }, [googlePending, onPendingChange]);

  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;

    if (!idToken) {
      toast.error("Google Sign-In Failed", {
        description: "Unable to retrieve your Google credentials. Please try again.",
      });
      return;
    }

    googleLogin(
      {
        payload: { idToken },
        next,
      },
      {
        onSuccess: () => {
          toast.success("Logged in successfully!", {
            description: "Welcome back!",
          });
        },
        onError: (error) => {
          toast.error("Google Sign-In Failed", {
            description: getErrorMessage(error),
          });
        },
      },
    );
  };

  const handleGoogleError = () => {
    toast.error("Google Sign-In Failed", {
      description: "Something went wrong with Google authentication. Please try again.",
    });
  };

  return (
    <div className="flex justify-center">
      <GoogleLogin
        theme="outline"
        shape="rectangular"
        text="continue_with"
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
      />
    </div>
  );
}
