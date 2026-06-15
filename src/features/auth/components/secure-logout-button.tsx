import { Button } from "@/components/ui/button";

import { useAuthSession } from "../hooks/use-auth-session";

export function SecureLogoutButton() {
  const { logout, isLoggingOut } = useAuthSession();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isLoggingOut}
      onClick={() => {
        void logout();
      }}
    >
      {isLoggingOut ? "Keluar..." : "Logout"}
    </Button>
  );
}
