"use client";

import React, { useState } from "react";
import { Edit, Trash2, Plus, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Label } from "@/shared/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/shared/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  TreePanel,
  TreeNodeData,
} from "@/shared/components/layout/app-content/tree-panel";
import { FacilityCategory, SpaceFunction, Facility } from "@/loc/model/types";
import { cn } from "@/shared/lib/utils";

interface LocationTreePanelProps {
  data: TreeNodeData[];
  selectedId: string | null;
  filters: {
    search: string;
    categoryId: string | null;
    facilityId: string | null;
    functionId: string | null;
  };
  filterOptions: {
    categories: FacilityCategory[];
    functions: SpaceFunction[];
    facilities: Facility[];
  };
  onSearch: (term: string) => void;
  onFilterChange: (
    key: "categoryId" | "facilityId" | "functionId",
    value: string | null,
  ) => void;
  onSelect: (id: string) => void;
  onCreateRoot: () => void;
  onCreateChild: (parentId: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function LocationTreePanel({
  data,
  selectedId,
  filters,
  filterOptions,
  onSearch,
  onFilterChange,
  onSelect,
  onCreateRoot,
  onCreateChild,
  onEdit,
  onDelete,
}: LocationTreePanelProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // 1. 트리 아이템 배지 (검색됨 배지 제거 -> 텍스트 색상으로 대체됨)
  const getItemBadge = (item: TreeNodeData) => {
    const locData = item.data as { is_active?: boolean };

    if (!locData || locData.is_active === undefined) return null;

    // 운영/중지 상태만 표시
    return locData.is_active
      ? {
          label: "운영",
          variant: "outline" as const,
          className: "bg-emerald-50 text-emerald-600 border-emerald-200",
        }
      : {
          label: "중지",
          variant: "outline" as const,
          className: "bg-slate-50 text-slate-500 border-slate-200",
        };
  };

  // 2. 호버 액션 버튼
  const renderItemActions = (item: TreeNodeData) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:text-emerald-600"
        onClick={(e) => {
          e.stopPropagation();
          onCreateChild(item.id);
        }}
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:text-indigo-600"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(item.id);
        }}
      >
        <Edit className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:text-red-600"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(item.id);
        }}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </>
  );

  // 3. 필터 상태 배지 (상단)
  const renderActiveBadges = () => {
    const activeBadges = [
      {
        key: "categoryId" as const,
        label: "분류",
        value: filters.categoryId,
        options: filterOptions.categories,
      },
      {
        key: "facilityId" as const,
        label: "시설",
        value: filters.facilityId,
        options: filterOptions.facilities,
      },
      {
        key: "functionId" as const,
        label: "기능",
        value: filters.functionId,
        options: filterOptions.functions,
      },
    ].filter((item) => item.value);

    if (activeBadges.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 mt-1">
        {activeBadges.map((badge) => {
          const selectedOption = badge.options.find(
            (opt) => String(opt.id) === badge.value,
          );
          if (!selectedOption) return null;
          return (
            <Badge
              key={badge.key}
              variant="secondary"
              className="pl-2 pr-1 py-0.5 h-6 text-[11px] font-normal bg-indigo-100 text-indigo-700 border border-indigo-200 hover:bg-indigo-200 transition-colors"
            >
              <span className="opacity-70 mr-1.5 font-semibold">
                {badge.label}:
              </span>
              <span className="font-bold mr-1">{selectedOption.name}</span>
              <button
                onClick={() => onFilterChange(badge.key, null)}
                className="ml-1 rounded-full p-0.5 hover:bg-indigo-300/50 text-indigo-600 hover:text-indigo-900"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>보기 필터 설정</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">분류</Label>
              <Select
                value={filters.categoryId || "all"}
                onValueChange={(v) => onFilterChange("categoryId", v)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  {filterOptions.categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">시설</Label>
              <Select
                value={filters.facilityId || "all"}
                onValueChange={(v) => onFilterChange("facilityId", v)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  {filterOptions.facilities.map((f) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">기능</Label>
              <Select
                value={filters.functionId || "all"}
                onValueChange={(v) => onFilterChange("functionId", v)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  {filterOptions.functions.map((f) => (
                    <SelectItem key={f.id} value={String(f.id)}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => {
                onFilterChange("categoryId", null);
                onFilterChange("facilityId", null);
                onFilterChange("functionId", null);
              }}
            >
              초기화
            </Button>
            <DialogClose asChild>
              <Button type="submit">확인</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TreePanel
        title="공간 탐색"
        onFilterClick={() => setIsFilterOpen(true)}
        isFilterActive={
          !!(filters.categoryId || filters.facilityId || filters.functionId)
        }
        headerBottom={renderActiveBadges()}
        // 🟢 [중요] 부모의 onCreateRoot를 TreePanel의 onCreate 프로퍼티에 연결
        onCreate={onCreateRoot}
        onCreateChild={selectedId ? () => onCreateChild(selectedId) : undefined}
        disableDelete={!selectedId}
        onSearch={onSearch}
        data={data}
        selectedId={selectedId}
        onSelect={onSelect}
        getItemBadge={getItemBadge}
        renderItemActions={renderItemActions}
        className="border-none"
      />
    </>
  );
}
