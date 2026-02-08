import { NextResponse } from "next/server";
import { getErrorMessage } from "@/shared/lib/utils";
import * as CodeService from "@/loc/lib/code-actions";

const errorRes = (e: unknown) =>
  NextResponse.json({ error: getErrorMessage(e) }, { status: 500 });

// GET: 목록 조회
export async function GET(
  req: Request,
  { params }: { params: Promise<{ entity: string }> },
) {
  const { entity } = await params;
  try {
    const data = await CodeService.listCodes(entity);
    return NextResponse.json(data);
  } catch (e) {
    return errorRes(e);
  }
}

// POST: 개별 추가
export async function POST(
  req: Request,
  { params }: { params: Promise<{ entity: string }> },
) {
  const { entity } = await params;
  try {
    const body = await req.json();
    const newItem = await CodeService.createCode(entity, body);
    return NextResponse.json(newItem);
  } catch (e) {
    return errorRes(e);
  }
}

// PATCH: 개별 수정
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ entity: string; id: string[] }> },
) {
  const { entity, id } = await params;
  try {
    const body = await req.json();
    const updated = await CodeService.updateCode(entity, Number(id[0]), body);
    return NextResponse.json(updated);
  } catch (e) {
    return errorRes(e);
  }
}

// DELETE: 개별 삭제
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ entity: string; id: string[] }> },
) {
  const { entity, id } = await params;
  try {
    await CodeService.deleteCode(entity, Number(id[0]));
    return NextResponse.json({ success: true });
  } catch (e) {
    return errorRes(e);
  }
}
