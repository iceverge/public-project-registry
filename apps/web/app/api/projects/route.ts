import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashProjectData } from "@/lib/chain";
import { createProject, listProjects } from "@/lib/storage";
import { ProjectRecord } from "@/lib/types";

const createSchema = z.object({
  contractor: z.string().min(1),
  province: z.string().min(1),
  budget: z.number().positive()
});

export async function GET() {
  const records = await listProjects();
  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const projectId = crypto.randomUUID();
  const { contractor, province, budget } = parsed.data;
  const dataHash = hashProjectData({ projectId, contractor, province, budget });

  const record: ProjectRecord = {
    projectId,
    contractor,
    province,
    budget,
    dataHash,
    createdAt: new Date().toISOString(),
    anchored: false
  };

  await createProject(record);

  return NextResponse.json(record, { status: 201 });
}
