import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/useAuth";
import { getToken } from "@/features/auth/auth.storage";
import {
  AnalysisJobProgressContext,
  type AnalysisJobProgress,
} from "./AnalysisJobProgressContext";

const WS_URL = import.meta.env.VITE_WS_URL ?? "";

interface CallAnalysisReadyPayload {
  jobId: string;
  companyId: string;
  callIds: string[];
  sections?: string[];
}

interface CallAnalysisErrorPayload {
  jobId: string;
  message: string;
}

interface CallAnalysisJobUpdatedPayload {
  jobId: string;
  status: string;
  progress: number;
  callIds?: string[];
}

export function RealtimeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);
  const readyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentJob, setCurrentJob] = useState<AnalysisJobProgress | null>(
    null
  );

  // The next person to sign in on this browser must not see the previous one's data.
  useEffect(() => {
    if (!isAuthenticated) queryClient.clear();
  }, [isAuthenticated, queryClient]);

  useEffect(() => {
    if (!WS_URL || !isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setCurrentJob(null);
      return;
    }

    const token = getToken();
    if (!token) return;

    const socket = io(WS_URL, {
      auth: { token },
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      if (import.meta.env.DEV) {
        console.log("[Realtime] Socket connected");
      }
    });

    socket.on(
      "CALL_ANALYSIS_JOB_UPDATED",
      (payload: CallAnalysisJobUpdatedPayload) => {
        if (import.meta.env.DEV) {
          console.log("[Realtime] CALL_ANALYSIS_JOB_UPDATED", payload);
        }
        setCurrentJob({
          jobId: payload.jobId,
          progress: payload.progress,
          status: payload.status,
          callIds: payload.callIds ?? [],
        });
      }
    );

    socket.on("CALL_ANALYSIS_READY", (payload: CallAnalysisReadyPayload) => {
      if (readyTimeoutRef.current) clearTimeout(readyTimeoutRef.current);
      setCurrentJob({
        jobId: payload.jobId,
        progress: 100,
        status: "completed",
        callIds: payload.callIds,
      });
      queryClient.invalidateQueries({
        queryKey: ["companyCalls", payload.companyId],
      });
      queryClient.invalidateQueries({
        queryKey: ["companyTimeline", payload.companyId],
      });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
      toast.success("Call analysis ready");
      readyTimeoutRef.current = setTimeout(() => setCurrentJob(null), 2000);
    });

    socket.on("CALL_ANALYSIS_ERROR", (payload: CallAnalysisErrorPayload) => {
      setCurrentJob(null);
      toast.error(payload.message ?? "Analysis failed");
    });

    return () => {
      if (readyTimeoutRef.current) clearTimeout(readyTimeoutRef.current);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, queryClient]);

  return (
    <AnalysisJobProgressContext.Provider
      value={{ currentJob, setCurrentJob }}
    >
      {children}
    </AnalysisJobProgressContext.Provider>
  );
}
