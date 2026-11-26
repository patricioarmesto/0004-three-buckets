import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./client";

export function usePresets() {
  return useQuery({ queryKey: ["presets"], queryFn: api.presets });
}

export function useSimulate() {
  return useMutation({ mutationFn: api.simulate });
}

export function usePlanNextYear() {
  return useMutation({ mutationFn: api.planNextYear });
}

export function useRuns() {
  return useQuery({ queryKey: ["runs"], queryFn: api.listRuns });
}

export function useCreateRun() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.createRun, onSuccess: () => qc.invalidateQueries({ queryKey: ["runs"] }) });
}

export function useUpdateRun() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: unknown }) => api.updateRun(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["runs"] })
  });
}

export function useDeleteRun() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.deleteRun, onSuccess: () => qc.invalidateQueries({ queryKey: ["runs"] }) });
}
