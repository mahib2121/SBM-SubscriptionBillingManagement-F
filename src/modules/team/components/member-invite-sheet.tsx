"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormError, FormField } from "@/components/shared/form-field";
import { getErrorMessage } from "@/lib/api/api-error";
import { ROLE_LABELS } from "@/lib/permissions/capabilities";
import {
  inviteMemberSchema,
  type InviteMemberFormValues,
} from "@/modules/team/schemas/team.schemas";
import { useInviteMember } from "@/modules/team/hooks/use-team";
import { BACKEND_ROLES } from "@/modules/team/types/team.types";

interface MemberInviteSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MemberInviteSheet(props: MemberInviteSheetProps) {
  if (!props.open) return null;
  return <MemberInviteSheetContent {...props} />;
}

function MemberInviteSheetContent({ open, onOpenChange }: MemberInviteSheetProps) {
  const mutation = useInviteMember();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteMemberFormValues>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { email: "", role: "ADMIN" },
  });

  async function onSubmit(values: InviteMemberFormValues) {
    setFormError(null);
    try {
      await mutation.mutateAsync({
        email: values.email.trim().toLowerCase(),
        role: values.role,
      });
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !mutation.isPending && onOpenChange(next)}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Invite a team member</SheetTitle>
          <SheetDescription>
            Send an email invitation to join this merchant workspace. They will get
            access as soon as they accept the invitation.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <SheetBody className="space-y-5">
            <FormError message={formError} />
            <FormField
              label="Work email"
              htmlFor="invite-email"
              error={errors.email?.message}
              hint="The invitation is sent to this address."
              required
            >
              <Input
                id="invite-email"
                type="email"
                placeholder="teammate@company.com"
                autoComplete="off"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </FormField>
            <FormField
              label="Role"
              htmlFor="invite-role"
              error={errors.role?.message}
              hint="Owners can manage team members, merchant settings and payment gateways. Admins manage billing operations."
              required
            >
              <NativeSelect id="invite-role" {...register("role")}>
                {BACKEND_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
            <div className="rounded-lg border bg-zinc-50 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              Invitations expire automatically. The current API does not expose pending
              invitations or a resend action, so the page lists active members only.
            </div>
          </SheetBody>
          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              Send invitation
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
