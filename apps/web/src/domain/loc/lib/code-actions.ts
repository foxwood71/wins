"use server";

import { db } from "@/shared/lib/db"; // 프로젝트의 DB 클라이언트에 맞춰 수정 필요
import { SpaceFunction } from "@/loc/model/types";

// 1. 엔티티(entity)와 실제 테이블명 매핑
const TABLE_MAP: Record<string, string> = {
  categories: "loc.facility_categories",
  types: "loc.space_types",
  functions: "loc.space_functions",
};

/**
 * 2. 목록 조회 (Read)
 */
export async function listCodes(entity: string) {
  const tableName = TABLE_MAP[entity];
  if (!tableName) throw new Error("유효하지 않은 엔티티입니다.");

  // 생성일 순으로 정렬하여 조회
  const result = await db.query(
    `SELECT * FROM ${tableName} ORDER BY created_at ASC`,
  );
  return result.rows;
}

/**
 * 3. 개별 추가 (Create)
 */
export async function createCode(entity: string, data: Partial<SpaceFunction>) {
  const tableName = TABLE_MAP[entity];

  // 1. 기본 컬럼 설정
  const columns = ["code", "name", "description", "is_active"];

  // 2. functions일 경우에만 category 컬럼 추가
  if (entity === "functions") columns.push("category");

  const values = columns.map((col) => data[col as keyof SpaceFunction]);
  const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");

  const query = `
    INSERT INTO ${tableName} (${columns.join(", ")})
    VALUES (${placeholders})
    RETURNING *
  `;

  return await db.query(query, values);
}

/**
 * 4. 개별 수정 (Update)
 */
export async function updateCode(
  entity: string,
  id: number,
  data: Partial<SpaceFunction>,
) {
  const tableName = TABLE_MAP[entity];

  const columns = ["code", "name", "description", "is_active"];
  if (entity === "functions") columns.push("category");

  // 실제 전달된 값만 SET 절로 만듦
  const setClause = columns.map((col, i) => `${col} = $${i + 2}`).join(", ");

  const values = columns.map((col) => data[col as keyof SpaceFunction]);

  const query = `
    UPDATE ${tableName}
    SET ${setClause}, updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING *
  `;

  return await db.query(query, [id, ...values]);
}

/**
 * 5. 개별 삭제 (Delete)
 */
export async function deleteCode(entity: string, id: number) {
  const tableName = TABLE_MAP[entity];

  try {
    const query = `DELETE FROM ${tableName} WHERE id = $1`;
    await db.query(query, [id]);
    return { success: true };
  } catch (error) {
    // 기본적으로 unknown 타입
    // 타입 가드를 사용하여 에러 객체의 code를 안전하게 확인 (any, unknown 선언방지)
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23503"
    ) {
      // PostgreSQL 외래키 위반 에러(23503) 감지
      throw new Error(
        "삭제할 수 없습니다. 현재 이 항목을 사용 중인 시설(Facility)이나 공간(Space)이 존재합니다.",
      );
    }
  }
}
