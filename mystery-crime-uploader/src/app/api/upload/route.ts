import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { executeUploadTask } from "@/lib/uploadWorkflow";
import { getUploadHistory } from "@/lib/storage";
import type { LanguageOption, UploadPreferences } from "@/lib/types";
import { persistUploadedFile } from "@/lib/fileUtils";

export const runtime = "nodejs";

export async function GET() {
  const history = await getUploadHistory();
  return NextResponse.json({ history });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const videoFile = formData.get("video");
    const thumbnailFile = formData.get("thumbnail");

    if (!(videoFile instanceof File)) {
      return NextResponse.json({ error: "Video file is required" }, { status: 400 });
    }
    if (!(thumbnailFile instanceof File)) {
      return NextResponse.json({ error: "Thumbnail file is required" }, { status: 400 });
    }

    const language = toLanguageOption(formData.get("language"));
    const keywords = (formData.get("keywords")?.toString() ?? "")
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    const visibility = formData.get("visibility") === "scheduled" ? "scheduled" : "public";
    const playlistId = formData.get("playlistId")?.toString() || undefined;
    const retryCount = Number(formData.get("retryCount") ?? "3");

    const preferences: UploadPreferences = {
      language,
      keywords,
      visibility,
      playlistId,
      audience: "not-made-for-kids",
      retryCount: Number.isFinite(retryCount) && retryCount > 0 ? retryCount : undefined,
      schedule: visibility === "scheduled" ? parseSchedule(formData) : undefined,
    };

    const requestId = nanoid();
    const { path: videoPath, filename: videoFilename } = await persistUploadedFile(videoFile, "videos");
    const { path: thumbnailPath, filename: thumbnailFilename } = await persistUploadedFile(
      thumbnailFile,
      "thumbnails",
    );

    const outcome = await executeUploadTask({
      videoPath,
      videoFilename,
      thumbnailPath,
      thumbnailFilename,
      preferences,
      requestId,
    });

    return NextResponse.json({ outcome });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected error",
      },
      { status: 500 },
    );
  }
}

function toLanguageOption(value: FormDataEntryValue | null): LanguageOption {
  if (value === "hi" || value === "hinglish") {
    return value;
  }
  return "en";
}

function parseSchedule(formData: FormData): UploadPreferences["schedule"] {
  const strategy = formData.get("scheduleStrategy") === "fixed" ? "fixed" : "best-time";
  if (strategy === "fixed") {
    const publishAt = formData.get("publishAt")?.toString();
    return publishAt
      ? {
          strategy,
          publishAt,
        }
      : {
          strategy: "best-time",
        };
  }

  const days = (formData.get("days")?.toString() ?? "")
    .split(",")
    .map((day) => Number(day) as 0 | 1 | 2 | 3 | 4 | 5 | 6)
    .filter((day) => Number.isInteger(day));

  const timeOfDay = formData.get("timeOfDay")?.toString();
  return {
    strategy: "best-time",
    daysOfWeek: days.length > 0 ? days : undefined,
    timeOfDay: timeOfDay && /^\d{2}:\d{2}$/.test(timeOfDay) ? timeOfDay : undefined,
  };
}
