"use client";

import { UserPlus } from "lucide-react";
import { toast } from "sonner";

import { FormDialog } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMerchantLocale } from "@/features/merchant/hooks";
import { formatDate } from "@/lib/format";

import { useInviteMember } from "../hooks";
import { inviteMemberSchema } from "../schemas";

export function InviteMemberDialog() {
  const invite = useInviteMember();
  const { timezone } = useMerchantLocale();

  return (
    <FormDialog
      trigger={
        <Button>
          <UserPlus />
          Invite member
        </Button>
      }
      title="Invite a team member"
      description="They get an email with a link to join. The invitation expires after 7 days."
      schema={inviteMemberSchema}
      defaultValues={{ email: "", role: "ADMIN" }}
      submitLabel="Send invitation"
      onSubmit={async (values) => {
        const inv = await invite.mutateAsync(values);
        toast.success(`Invitation sent to ${inv.email}`, {
          description: `It expires on ${formatDate(inv.expiresAt, timezone)}.`,
        });
      }}
    >
      {(form) => (
        <>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="off" placeholder="name@company.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="OWNER">Owner</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>
                  Admins manage products, customers, subscriptions and invoices. Owners can also change settings and
                  the team.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </FormDialog>
  );
}
