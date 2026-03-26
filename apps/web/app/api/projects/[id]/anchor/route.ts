import { NextResponse } from "next/server";
import { getProjectById, markProjectAnchored } from "@/lib/storage";
import { submitProjectToChain } from "@/lib/chain";

type Context = { params: { id: string } };

export async function POST(_: Request, context: Context) {
  const { id } = context.params;
  const project = await getProjectById(id);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (project.anchored) {
    return NextResponse.json(
      { error: "Project already anchored", txHash: project.txHash },
      { status: 409 }
    );
  }

  try {
    const txHash = await submitProjectToChain({
      projectId: project.projectId,
      contractor: project.contractor,
      province: project.province,
      budget: project.budget,
      dataHash: project.dataHash
    });

    const updatedProject = await markProjectAnchored(project.projectId, txHash);
    if (!updatedProject) {
      return NextResponse.json({ error: "Project not found after update" }, { status: 404 });
    }

    return NextResponse.json(updatedProject);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to anchor project";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
