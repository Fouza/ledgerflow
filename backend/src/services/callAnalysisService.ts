import { randomBytes } from "crypto";
import { Job } from "../db/models/Job";
import { Call } from "../db/models/Call";
import { TimelineItem } from "../db/models/TimelineItem";
import { getTranscriptProvider } from "./transcripts";
import { generateSectionHtml } from "./analysis/htmlSectionGenerator";
import { emitToUser } from "../realtime/emit";
import { ANALYSIS_SECTIONS } from "./analysis/sections";


export interface StartCallAnalysisInput {
  companyId: string;
  callIds: string[];
  sections?: string[];
  userId: string;
}

export interface StartedJob {
  jobId: string;
  sections: string[];
}

/** Saves the job before returning, so a client can poll it as soon as it gets the 202. */
export async function startCallAnalysisJob(
  input: StartCallAnalysisInput
): Promise<StartedJob> {
  const sections = input.sections?.length ? input.sections : [...ANALYSIS_SECTIONS];
  const publicId = `job-${randomBytes(8).toString("hex")}`;
  const job = new Job({
    publicId,
    type: "CALL_ANALYSIS",
    companyPublicId: input.companyId,
    callPublicIds: input.callIds,
    sections,
    status: "queued",
    progress: 0,
    createdByUserId: input.userId,
  });
  await job.save();
  executeCallAnalysisJob(publicId).catch((err) => {
    console.error("Call analysis job failed:", err);
  });
  return { jobId: publicId, sections };
}

async function executeCallAnalysisJob(jobId: string): Promise<void> {
  const job = await Job.findOne({ publicId: jobId });
  if (!job) return;
  if (job.status !== "queued") return;

  const userId = job.createdByUserId;
  const emit = (event: string, payload: unknown) => emitToUser(userId, event, payload);

  try {
    job.status = "processing";
    job.progress = 5;
    await job.save();
    emit("CALL_ANALYSIS_JOB_UPDATED", {
      jobId: job.publicId,
      status: job.status,
      progress: job.progress,
      callIds: job.callPublicIds,
    });

    const provider = getTranscriptProvider();
    const totalCalls = job.callPublicIds.length;
    const totalSections = job.sections.length;
    const totalSteps = totalCalls * Math.max(totalSections, 1);
    let completedSteps = 0;

    function updateProgress() {
      completedSteps += 1;
      const progress = 5 + Math.floor((completedSteps / totalSteps) * 90);
      job!.progress = Math.min(progress, 95);
    }

    for (const callPublicId of job.callPublicIds) {
      const call = await Call.findOne({ publicId: callPublicId });
      if (!call) {
        job.status = "failed";
        job.error = `Call not found: ${callPublicId}`;
        await job.save();
        emit("CALL_ANALYSIS_ERROR", { jobId, message: job.error });
        return;
      }

      call.analysis = call.analysis ?? {};
      call.analysis.loadingSections = job.sections;
      await call.save();

      try {
        const transcript = await provider.getTranscript({
          hasRecording: call.hasRecording,
          transcriptText: call.transcriptText,
          occurredAt: call.occurredAt,
          direction: call.direction,
          durationSec: call.durationSec,
          contactName: call.contactName,
          phone: call.phone,
        });

        call.analysis.sections = call.analysis.sections ?? {};
        for (const sectionName of job.sections) {
          const html = generateSectionHtml(
            sectionName,
            transcript.transcriptText,
            transcript.meta
          );
          call.analysis.sections[sectionName] = html;
          // Mixed field: Mongoose does not see changes made inside the object.
          call.markModified("analysis.sections");
          updateProgress();
          await job.save();
          emit("CALL_ANALYSIS_JOB_UPDATED", {
            jobId: job.publicId,
            status: job.status,
            progress: job.progress,
            callIds: job.callPublicIds,
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Transcript unavailable";
        call.analysis.loadingSections = undefined;
        await call.save();
        job.status = "failed";
        job.error = message;
        await job.save();
        emit("CALL_ANALYSIS_ERROR", { jobId, message });
        return;
      }

      call.analysis.loadingSections = undefined;
      const analyzedAt = new Date();
      call.analysis.analyzedAt = analyzedAt;
      await call.save();

      const timelinePublicId = `ti-analysis-${job.publicId}-${call.publicId}`;
      await TimelineItem.findOneAndUpdate(
        { publicId: timelinePublicId },
        {
          $set: {
            publicId: timelinePublicId,
            companyPublicId: job.companyPublicId,
            type: "call_analysis",
            occurredAt: analyzedAt,
            title: "Call analysis completed",
            subtitle: `${call.contactName} — ${job.sections.join(", ")}`,
            meta: { jobId: job.publicId, callId: call.publicId },
            ref: { kind: "call", id: call.publicId },
          },
        },
        { upsert: true }
      );
    }

    job.status = "completed";
    job.progress = 100;
    await job.save();
    emit("CALL_ANALYSIS_JOB_UPDATED", {
      jobId: job.publicId,
      status: job.status,
      progress: job.progress,
      callIds: job.callPublicIds,
    });
    emit("CALL_ANALYSIS_READY", {
      jobId: job.publicId,
      companyId: job.companyPublicId,
      callIds: job.callPublicIds,
      sections: job.sections,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Job failed";
    job.status = "failed";
    job.error = message;
    await job.save();
    for (const callPublicId of job.callPublicIds) {
      const call = await Call.findOne({ publicId: callPublicId });
      if (call?.analysis?.loadingSections) {
        call.analysis.loadingSections = undefined;
        await call.save();
      }
    }
    emitToUser(userId, "CALL_ANALYSIS_ERROR", { jobId, message });
  }
}
