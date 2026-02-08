// src/domain/loc/lib/use-code-management.ts
import { useState, useCallback, useEffect } from "react";
import { codeRepository } from "@/loc/lib/code-repository";
import { FacilityCategory, SpaceType, SpaceFunction } from "@/loc/model/types";

export function useCodeManagement() {
  const [categories, setCategories] = useState<FacilityCategory[]>([]);
  const [types, setTypes] = useState<SpaceType[]>([]);
  const [functions, setFunctions] = useState<SpaceFunction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // --- 1. 조회 (Read) ---
  // 시설 분류 목록 조회
  const loadCategories = useCallback(async () => {
    const data = await codeRepository.list<FacilityCategory>("categories");
    setCategories(data);
  }, []);

  // 공간 유형 목록 조회
  const loadTypes = useCallback(async () => {
    try {
      const data = await codeRepository.list<SpaceType>("types");
      setTypes(data);
    } catch (error) {
      console.error("Types 로딩 실패:", error);
    }
  }, []);

  // 공간 기능 목록 조회
  const loadFunctions = useCallback(async () => {
    try {
      const data = await codeRepository.list<SpaceFunction>("functions");
      setFunctions(data);
    } catch (error) {
      console.error("Functions 로딩 실패:", error);
    }
  }, []);

  // 전체 데이터 한꺼번에 로드
  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      await Promise.all([loadCategories(), loadTypes(), loadFunctions()]);
    } finally {
      setIsLoading(false);
    }
  }, [loadCategories, loadTypes, loadFunctions]);

  // 초기 렌더링 시 로드 실행
  useEffect(() => {
    loadAll();
  }, [loadAll]);

  /**
   * ------------ CRUD 액션 (Actions) ------------
   */
  /**
   * 시설 분류 (Categories) CRUD 액션
   */
  // --- 1. 추가 (Create) ---
  const addCategory = async (data: Partial<FacilityCategory>) => {
    await codeRepository.create("categories", data);
    await loadCategories(); // 추가 후 목록 자동 갱신
  };

  // --- 2. 수정 (Update) ---
  const updateCategory = async (
    id: number,
    data: Partial<FacilityCategory>,
  ) => {
    await codeRepository.update("categories", id, data);
    await loadCategories(); // 수정 후 목록 자동 갱신
  };

  // --- 3. 삭제 (Delete) ---
  const deleteCategory = async (id: number) => {
    await codeRepository.delete("categories", id);
    await loadCategories(); // 삭제 후 목록 자동 갱신
  };

  /**
   * 공간 유형 (Types) CRUD 액션
   */
  // --- 1. 추가 (Create) ---
  const addType = async (data: Partial<SpaceType>) => {
    await codeRepository.create("types", data);
    await loadTypes();
  };

  // --- 2. 수정 (Update) ---
  const updateType = async (id: number, data: Partial<SpaceType>) => {
    await codeRepository.update("types", id, data);
    await loadTypes();
  };

  // --- 3. 삭제 (Delete) ---
  const deleteType = async (id: number) => {
    await codeRepository.delete("types", id);
    await loadTypes();
  };

  /**
   * 공간 기능 (Functions) 액션 CRUD 액션
   */
  // --- 1. 추가 (Create) ---
  const addFunction = async (data: Partial<SpaceFunction>) => {
    await codeRepository.create("functions", data);
    await loadFunctions();
  };

  // --- 2. 수정 (Update) ---
  const updateFunction = async (id: number, data: Partial<SpaceFunction>) => {
    await codeRepository.update("functions", id, data);
    await loadFunctions();
  };

  // --- 3. 삭제 (Delete) ---
  const deleteFunction = async (id: number) => {
    await codeRepository.delete("functions", id);
    await loadFunctions();
  };
  return {
    // 데이터 상태
    categories,
    types,
    functions,
    isLoading,

    // 조작 함수들
    actions: {
      loadAll,
      // 분류(Category) 관련
      loadCategories,
      addCategory,
      updateCategory,
      deleteCategory,
      // 유형(Type) 관련
      loadTypes,
      addType,
      updateType,
      deleteType,
      // 기능(Function) 관련
      loadFunctions,
      addFunction,
      updateFunction,
      deleteFunction,
    },
  };
}
