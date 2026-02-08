import { NextResponse } from "next/server";
import * as LocService from "@/domain/loc/lib/location-actions"; // 경로 확인 필요 (User provided path was @/loc/lib/location-actions)

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

// =============================================================================
// GET: 목록 조회 (Fetch All)
// =============================================================================
export async function GET(request: Request) {
  try {
    const data = await LocService.getLocationList();
    return NextResponse.json(data);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

// =============================================================================
// POST: 생성
// =============================================================================
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // createLocation은 DTO를 받지만, 여기서는 body 전체를 넘겨주거나 매핑합니다.
    const newItem = await LocService.createLocation({
      name: body.name,
      code: body.code,
      type: body.type,
      parent_id: body.parent_id ?? body.parentId,
      facility_id: body.facility_id,
      category_id: body.category_id,
      space_type_id: body.space_type_id,
      space_function_id: body.space_function_id,
      description: body.description,
      area_size: body.area_size,
      is_restricted: body.is_restricted,
      address: body.address,
    });

    return NextResponse.json(newItem);
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

// =============================================================================
// 🟢 [추가] PUT: 수정
// =============================================================================
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id?: string[] }> },
) {
  try {
    const resolvedParams = await params;
    // URL이 /api/v1/loc/[id] 형태라고 가정하고 id 추출
    // [[...id]] catch-all 라우트라면 id?.[0]이 실제 ID입니다.
    const idParam = resolvedParams.id?.[0];

    if (!idParam) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    const body = await request.json();

    // location-actions.ts에 추가한 updateLocation 호출
    // body에는 { name, code, is_active ... } 등이 들어있습니다.
    const updatedItem = await LocService.updateLocation(Number(idParam), body);

    return NextResponse.json(updatedItem);
  } catch (error: unknown) {
    console.error("PUT Error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

// =============================================================================
// DELETE: 삭제
// =============================================================================
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id?: string[] }> },
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);

    const idParam = resolvedParams.id?.[0];
    const typeParam = searchParams.get("type");

    if (!idParam || !typeParam) {
      return NextResponse.json(
        { error: "ID and Type required" },
        { status: 400 },
      );
    }

    await LocService.deleteLocation(
      Number(idParam),
      typeParam as "facility" | "space",
    );

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
