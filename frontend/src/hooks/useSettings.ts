import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  settingsService,
  UpdateSettingsInput,
} from "@/services/settings.service";
import { rescheduleNotifications } from "@/lib/notifications";
import type { UserSettings } from "@/types";

export function useSettings() {
  return useQuery<UserSettings, Error>({
    queryKey: ["settings"],
    queryFn: () => settingsService.get(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSettingsInput) => settingsService.update(input),
    // Controls answer the tap immediately; a failed save puts the old value back.
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: ["settings"] });
      const previous = qc.getQueryData<UserSettings>(["settings"]);
      if (previous) qc.setQueryData(["settings"], { ...previous, ...input });
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) qc.setQueryData(["settings"], context.previous);
    },
    onSuccess: async (data, input) => {
      qc.setQueryData(["settings"], data);
      // Direction change alters the whole daily queue.
      const study = qc.invalidateQueries({ queryKey: ["study"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      if (input.studyDirection) {
        qc.invalidateQueries({ queryKey: ["stats"] });
        // Reminder counts come from the current direction's queue.
        void rescheduleNotifications();
        // Stay pending until the visible queue belongs to the new direction.
        await study;
      }
    },
  });
}
