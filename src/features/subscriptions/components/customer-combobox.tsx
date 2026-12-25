"use client";

import { useEffect, useState } from "react";
import { Check, ChevronsUpDown, Loader2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCustomer, useCustomers } from "@/features/customers/hooks";
import type { Customer } from "@/features/customers/types";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";

import { QuickCustomerDialog } from "./quick-customer-dialog";

export interface CustomerComboboxProps {
  value: string | undefined;
  onChange: (id: string | undefined, customer?: Customer) => void;
  /** Adds a "+ New customer" item that opens an inline create dialog. */
  allowCreate?: boolean;
  /** Shows an "x" to clear the selection (filters). */
  clearable?: boolean;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  // Passed through by FormControl.
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

/** Searchable customer picker backed by GET /customers?search= (server-side search). */
export function CustomerCombobox({
  value,
  onChange,
  allowCreate = false,
  clearable = false,
  placeholder = "Select a customer",
  className,
  disabled,
  ...aria
}: CustomerComboboxProps) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Customer | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSearch(term.trim()), 250);
    return () => clearTimeout(t);
  }, [term]);

  const list = useCustomers({ page: 1, limit: 20, search: search || undefined }, { enabled: open });
  // Label for a value we did not pick here (e.g. ?customerId= in the URL).
  const known = picked && picked.id === value ? picked : null;
  const lookup = useCustomer(value && !known ? value : undefined);
  const selected = known ?? (value ? lookup.data : undefined);

  const select = (c: Customer) => {
    setPicked(c);
    onChange(c.id, c);
    setOpen(false);
  };

  const label = selected ? selected.name : value && lookup.isLoading ? "Loading…" : placeholder;

  return (
    <>
      <div className={cn("relative flex w-full items-center", className)}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              className={cn(
                "w-full justify-between font-normal",
                !selected && "text-muted-foreground",
                clearable && value && "pr-9",
                aria["aria-invalid"] && "border-destructive",
              )}
              {...aria}
            >
              <span className="min-w-0 truncate text-left">
                {label}
                {selected && (
                  <span className="ml-2 hidden text-muted-foreground sm:inline">{selected.email}</span>
                )}
              </span>
              {!(clearable && value) && <ChevronsUpDown className="opacity-50" />}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput value={term} onValueChange={setTerm} placeholder="Search name, email or company" />
              <CommandList>
                {list.isLoading ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" /> Loading customers
                  </div>
                ) : list.error ? (
                  <div className="px-3 py-6 text-center text-sm text-destructive">{getErrorMessage(list.error)}</div>
                ) : list.data?.data.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    {search ? "No matching customers." : "No customers yet."}
                  </div>
                ) : null}
                {list.data && list.data.data.length > 0 && (
                  <CommandGroup>
                    {list.data.data.map((c) => (
                      <CommandItem key={c.id} value={c.id} onSelect={() => select(c)}>
                        <Check className={cn(value === c.id ? "opacity-100" : "opacity-0")} />
                        <div className="grid min-w-0">
                          <span className="truncate">{c.name}</span>
                          <span className="truncate text-xs text-muted-foreground">{c.email}</span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                {allowCreate && (
                  <>
                    <CommandSeparator />
                    <CommandGroup>
                      <CommandItem
                        value="__new_customer__"
                        onSelect={() => {
                          setOpen(false);
                          setCreateOpen(true);
                        }}
                      >
                        <Plus />
                        New customer{term.trim() ? ` "${term.trim()}"` : ""}
                      </CommandItem>
                    </CommandGroup>
                  </>
                )}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {clearable && value && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute right-0.5 size-8"
            aria-label="Clear customer"
            onClick={() => {
              setPicked(null);
              onChange(undefined);
            }}
          >
            <X />
          </Button>
        )}
      </div>
      {allowCreate && (
        <QuickCustomerDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          initialName={term.trim()}
          onCreated={(c) => {
            setTerm("");
            select(c);
          }}
        />
      )}
    </>
  );
}
