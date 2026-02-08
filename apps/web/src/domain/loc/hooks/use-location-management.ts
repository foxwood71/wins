"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import {
  fetchLocations,
  deleteLocation,
  createLocation,
  updateLocation,
} from "@/loc/lib/location-repository";
import {
  Facility,
  Space,
  CreateLocationDto,
  UpdateLocationDto,
} from "@/loc/model/types";
import { useLocationTreeLogic } from "./use-location-tree-logic";

export function useLocationManagement() {
  // 1. [State] 데이터와 UI 상태
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [selectedNodeId, setSelectedKey] = useState<string | null>(null);

  // 🔴 [삭제] 중복된 상태입니다. filters.search 하나로 통합합니다.
  // const [searchTerm, setSearchTerm] = useState("");

  // 필터 상태 관리 (트리 로직은 이것을 바라봅니다)
  const [filters, setFilters] = useState({
    search: "",
    categoryId: null as string | null,
    facilityId: null as string | null,
    functionId: null as string | null,
  });

  // 2. [Fetch] 데이터 로딩
  const loadData = useCallback(async () => {
    try {
      const data = await fetchLocations();
      setFacilities(data.filter((d) => d.type === "facility") as Facility[]);
      setSpaces(data.filter((d) => d.type === "space") as Space[]);
    } catch (err) {
      console.error("데이터 로딩 실패:", err);
    }
  }, []);

  useEffect(() => {
    const initData = async () => {
      await loadData();
    };
    initData();
  }, [loadData]);

  // 3. [Helper] 트리 데이터 생성
  const treeData = useLocationTreeLogic(facilities, spaces, filters);

  // 4. [Helper] 현재 선택된 실제 데이터 찾기
  const selectedData = useMemo(() => {
    if (!selectedNodeId) return null;
    if (selectedNodeId.startsWith("fac-")) {
      return facilities.find((f) => `fac-${f.id}` === selectedNodeId) || null;
    }
    return spaces.find((s) => `space-${s.id}` === selectedNodeId) || null;
  }, [selectedNodeId, facilities, spaces]);

  // 5. [Actions] 비즈니스 로직 핸들러
  const actions = {
    // 🟢 [수정] 검색어를 입력받으면 filters.search를 업데이트합니다!
    setSearchTerm: (term: string) => {
      console.log(`[Hook] 🔄 검색어 변경 요청: "${term}"`);
      setFilters((prev) => ({ ...prev, search: term }));
    },

    setFilter: (key: keyof typeof filters, value: string | null) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value === "all" ? null : value,
      }));
    },
    handleSelectNode: (id: string) => setSelectedKey(id),

    addFacility: async (data: Partial<Facility>) => {
      const payload = { ...data, type: "facility" } as CreateLocationDto;
      await createLocation(payload);
      await loadData();
    },

    addSpace: async (data: Partial<Space>) => {
      const payload = { ...data, type: "space" } as CreateLocationDto;
      await createLocation(payload);
      await loadData();
    },

    handleDelete: async () => {
      if (!selectedNodeId || !selectedData) return;
      if (!confirm("정말 삭제하시겠습니까? 하위 항목도 모두 삭제됩니다."))
        return;

      try {
        await deleteLocation(selectedData.id, selectedData.type);
        await loadData();
        setSelectedKey(null);
      } catch (e) {
        console.error(e);
        alert("삭제에 실패했습니다.");
      }
    },

    updateFacility: async (id: number, data: Partial<Facility>) => {
      const payload = { ...data } as Partial<Facility>;
      delete payload.id;
      delete payload.category_info;
      delete payload.created_at;
      delete payload.updated_at;
      delete payload.parent_id;
      await updateLocation(id, payload as UpdateLocationDto);
      await loadData();
    },

    updateSpace: async (id: number, data: Partial<Space>) => {
      const payload = { ...data } as Partial<Space>;
      delete payload.id;
      delete payload.type_info;
      delete payload.function_info;
      delete payload.created_at;
      delete payload.updated_at;
      await updateLocation(id, payload as UpdateLocationDto);
      await loadData();
    },
  };

  return {
    state: {
      treeData,
      selectedNodeId,
      selectedData,
      filters,
      facilities,
    },
    actions,
  };
}
