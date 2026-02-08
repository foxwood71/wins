"use client";

import { useMemo } from "react";
import { Facility, Space } from "@/loc/model/types";
import { TreeNodeData } from "@/shared/components/layout/app-content/tree-panel";

interface InternalNode {
  id: string;
  label: string;
  data: Facility | Space;
  children?: InternalNode[];
  isSearchMatch?: boolean;
}

export function useLocationTreeLogic(
  facilities: Facility[],
  spaces: Space[],
  filters: {
    search: string;
    categoryId: string | null;
    facilityId: string | null;
    functionId: string | null;
  },
) {
  const treeNodes = useMemo(() => {
    const lowerTerm = filters.search.toLowerCase();

    // 1. 카테고리/시설 ID 필터링
    let filteredFacs = facilities;
    if (filters.categoryId) {
      filteredFacs = filteredFacs.filter(
        (f) => f.category_id === Number(filters.categoryId),
      );
    }
    if (filters.facilityId) {
      filteredFacs = filteredFacs.filter(
        (f) => f.id === Number(filters.facilityId),
      );
    }

    // 2. 공간 그룹화
    const spacesByParent: Record<number, Space[]> = {};
    const spacesByFacility: Record<number, Space[]> = {};

    spaces.forEach((s) => {
      if (
        filters.functionId &&
        s.space_function_id !== Number(filters.functionId)
      ) {
        return;
      }
      if (typeof s.parent_id === "number" && s.parent_id > 0) {
        if (!spacesByParent[s.parent_id]) spacesByParent[s.parent_id] = [];
        spacesByParent[s.parent_id].push(s);
      } else {
        if (!spacesByFacility[s.facility_id])
          spacesByFacility[s.facility_id] = [];
        spacesByFacility[s.facility_id].push(s);
      }
    });

    // 3. 재귀적 노드 생성 (검색어 필터링 적용)
    const checkSearchMatch = (name: string, code: string) => {
      if (!filters.search) return false;
      return (
        name.toLowerCase().includes(lowerTerm) ||
        code.toLowerCase().includes(lowerTerm)
      );
    };

    const buildSpaceNodes = (space: Space): InternalNode | null => {
      const children = spacesByParent[space.id] || [];
      const validChildren = children
        .map(buildSpaceNodes)
        .filter((n): n is InternalNode => n !== null);

      const isMatch = checkSearchMatch(space.name, space.code);

      // 🟢 [핵심 수정] 검색어가 있는데, 나도 매칭 안 되고 자식도 없으면 -> 제거(null)
      if (filters.search && !isMatch && validChildren.length === 0) {
        return null;
      }

      return {
        id: `space-${space.id}`,
        label: space.name,
        data: space,
        children: validChildren.length > 0 ? validChildren : undefined,
        isSearchMatch: isMatch,
      };
    };

    return filteredFacs
      .map((fac): InternalNode | null => {
        const rootSpaces = spacesByFacility[fac.id] || [];
        const validChildren = rootSpaces
          .map(buildSpaceNodes)
          .filter((n): n is InternalNode => n !== null);

        const isMatch = checkSearchMatch(fac.name, fac.code);

        // 🟢 [핵심 수정] 시설도 동일하게 필터링
        if (filters.search && !isMatch && validChildren.length === 0) {
          return null;
        }

        return {
          id: `fac-${fac.id}`,
          label: fac.name,
          data: fac,
          children: validChildren.length > 0 ? validChildren : undefined,
          isSearchMatch: isMatch,
        };
      })
      .filter((n): n is InternalNode => n !== null);
  }, [facilities, spaces, filters]);

  return useMemo<TreeNodeData[]>(() => {
    const convert = (nodes: InternalNode[]): TreeNodeData[] => {
      return nodes.map((node) => ({
        id: node.id,
        name: node.label,
        children: node.children ? convert(node.children) : undefined,
        data: {
          ...node.data,
          type: node.id.startsWith("fac-") ? "facility" : "space",
          isSearchMatch: node.isSearchMatch,
        },
      }));
    };
    return convert(treeNodes);
  }, [treeNodes]);
}
