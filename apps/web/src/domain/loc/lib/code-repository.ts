import { SpaceFunction, BaseCode } from "@/loc/model/types";

// 공통 API 응답 처리 유틸리티
const handleResponse = async (res: Response) => {
  const data = await res.json();
  if (!res.ok) {
    // 서버에서 보낸 에러 메시지가 있으면 던지고, 없으면 기본 메시지
    throw new Error(data.error || "서버 통신 중 오류가 발생했습니다.");
  }
  return data;
};

const API_BASE = "/api/v1/loc/codes";

/**
 * 기초 코드(카테고리, 유형, 기능) 통합 리포지토리
 * 아무타입이나 들어오는걸 방지하는 타입제한
 * T extends BaseCode = BaseCode <- T는 최소한 BaseCode의 규격은 갖춰야 하며, 기본값은 BaseCode이다.
 **/
export const codeRepository = {
  // 1. 목록 조회
  async list<T extends BaseCode = BaseCode>(entity: string): Promise<T[]> {
    const res = await fetch(`${API_BASE}/${entity}`);
    return handleResponse(res);
  },

  // 2. 개별 추가
  async create<T extends BaseCode = BaseCode>(
    entity: string,
    data: Partial<SpaceFunction>,
  ): Promise<T> {
    const res = await fetch(`${API_BASE}/${entity}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // 3. 개별 수정
  async update<T extends BaseCode = BaseCode>(
    entity: string,
    id: number,
    data: Partial<SpaceFunction>,
  ): Promise<T> {
    const res = await fetch(`${API_BASE}/${entity}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // 4. 개별 삭제
  async delete(entity: string, id: number): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/${entity}/${id}`, {
      method: "DELETE",
    });
    return handleResponse(res);
  },
};
