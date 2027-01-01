import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";

/**
 * Opens the word editor with the meaning field focused. Undefined for users who
 * may not edit words (the editor route is admin-only; the native user is admin),
 * so callers can hide the control instead of sending them to a dead end.
 */
export function useEditWord(): ((wordId: string) => void) | undefined {
  const navigate = useNavigate();
  const canEdit = useAuthStore((s) => s.user?.role === "ADMIN");
  const edit = useCallback(
    (wordId: string) => navigate(`/admin/words/${wordId}/edit?focus=per`),
    [navigate],
  );
  return canEdit ? edit : undefined;
}
