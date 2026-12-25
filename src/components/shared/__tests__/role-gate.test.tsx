import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { RoleGate } from "@/components/shared/role-gate";
import { useMerchantStore } from "@/stores/merchant-store";

afterEach(() => {
  act(() => useMerchantStore.getState().clear());
});

describe("RoleGate", () => {
  it("renders children for an allowed role", () => {
    act(() => useMerchantStore.getState().setMerchant("m1", "OWNER"));
    render(
      <RoleGate allow={["OWNER"]}>
        <button>Invite</button>
      </RoleGate>,
    );
    expect(screen.getByRole("button", { name: "Invite" })).toBeInTheDocument();
  });

  it("hides children for a role that is not allowed", () => {
    act(() => useMerchantStore.getState().setMerchant("m1", "ADMIN"));
    render(
      <RoleGate allow={["OWNER"]} fallback={<span>No access</span>}>
        <button>Invite</button>
      </RoleGate>,
    );
    expect(screen.queryByRole("button", { name: "Invite" })).not.toBeInTheDocument();
    expect(screen.getByText("No access")).toBeInTheDocument();
  });

  it("renders nothing before the session loads", () => {
    render(
      <RoleGate allow={["OWNER", "ADMIN"]}>
        <button>Create</button>
      </RoleGate>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("allows both roles when both are listed", () => {
    act(() => useMerchantStore.getState().setMerchant("m1", "ADMIN"));
    render(
      <RoleGate allow={["OWNER", "ADMIN"]}>
        <button>Create</button>
      </RoleGate>,
    );
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });
});
