"use client";

import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  createContext,
  useContext,
  KeyboardEvent,
} from "react";
import { Tree, TreeApi, NodeRendererProps } from "react-arborist";
import {
  Search,
  ChevronsDownUp,
  ChevronsUpDown,
  Plus,
  Pencil,
  Trash2,
  Folder,
  FolderOpen,
  File,
  ChevronRight,
  ChevronDown,
  Factory,
  Box,
  Filter,
  X,
} from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Badge, badgeVariants } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { ToolbarButton } from "@/shared/components/layout/app-content";
import { VariantProps } from "class-variance-authority";

// (타입 및 헬퍼 함수 생략 - 이전과 동일)
export interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
  data?: {
    type?: "facility" | "space" | string;
    isSearchMatch?: boolean;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
interface BadgeConfig {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}
interface TreePanelContextValue {
  getItemBadge?: (item: TreeNodeData) => BadgeConfig | null;
  getItemIcon?: (
    item: TreeNodeData,
    isOpen: boolean,
  ) => React.ElementType | null;
  renderItemActions?: (item: TreeNodeData) => React.ReactNode;
}
const TreePanelContext = createContext<TreePanelContextValue | null>(null);

function findAncestorIds(
  nodes: TreeNodeData[],
  targetId: string,
  currentPath: string[] = [],
): string[] | null {
  for (const node of nodes) {
    if (node.id === targetId) return currentPath;
    if (node.children) {
      const result = findAncestorIds(node.children, targetId, [
        ...currentPath,
        node.id,
      ]);
      if (result) return result;
    }
  }
  return null;
}

const NodeRenderer = ({
  node,
  style,
  dragHandle,
}: NodeRendererProps<TreeNodeData>) => {
  const item = node.data;
  const isSelected = node.isSelected;
  const isOpen = node.isOpen;
  const hasChildren = !node.isLeaf;
  const context = useContext(TreePanelContext);
  const { getItemIcon, getItemBadge, renderItemActions } = context || {};
  const isSearchMatch = item.data?.isSearchMatch;

  let resolvedIcon: React.ElementType | null = getItemIcon
    ? getItemIcon(item, isOpen)
    : null;
  if (!resolvedIcon) {
    const type = item.data?.type;
    if (type === "facility") resolvedIcon = Factory;
    else if (type === "space")
      resolvedIcon = hasChildren ? (isOpen ? FolderOpen : Folder) : Box;
    else resolvedIcon = hasChildren ? (isOpen ? FolderOpen : Folder) : File;
  }

  const badge = getItemBadge?.(item);

  return (
    <div style={style} className="pr-2">
      <div
        ref={dragHandle}
        onClick={(e) => node.handleClick(e)}
        className={cn(
          "flex items-center w-full h-full cursor-pointer px-2 rounded-sm transition-colors outline-none group",
          isSelected
            ? "bg-indigo-50 text-indigo-700"
            : "hover:bg-slate-100 text-slate-600",
        )}
      >
        <div
          className="flex items-center justify-center w-6 h-6 shrink-0 text-slate-400"
          onClick={(e) => {
            e.stopPropagation();
            node.toggle();
          }}
        >
          {hasChildren ? (
            isOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )
          ) : (
            <div className="w-3.5 h-3.5" />
          )}
        </div>
        <div className="flex items-center flex-1 min-w-0 py-1 gap-2">
          {resolvedIcon &&
            React.createElement(resolvedIcon, {
              className: cn(
                "h-4 w-4 shrink-0",
                isSelected ? "text-indigo-600" : "text-slate-400",
              ),
            })}
          <span
            className={cn(
              "truncate text-sm font-medium flex-1",
              isSearchMatch && !isSelected && "text-orange-600 font-bold",
              isSearchMatch && isSelected && "text-indigo-700 font-bold",
            )}
          >
            {item.name}
          </span>
          {badge && (
            <Badge
              variant={badge.variant || "outline"}
              className={cn(
                "text-[10px] px-1.5 h-4 font-normal shrink-0",
                badge.className,
              )}
            >
              {badge.label}
            </Badge>
          )}
          {renderItemActions && (
            <div
              className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {renderItemActions(item)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface TreePanelProps {
  title?: string;
  data: TreeNodeData[];
  selectedId: string | null;
  className?: string;
  hideHeader?: boolean;
  onFilterClick?: () => void;
  isFilterActive?: boolean;
  headerBottom?: React.ReactNode;
  onSearch?: (term: string) => void;
  onSelect: (nodeId: string) => void;
  onCreate?: () => void;
  onCreateChild?: () => void;
  onUpdate?: () => void;
  onDelete?: () => void;
  disableDelete?: boolean;
  getItemBadge?: (item: TreeNodeData) => BadgeConfig | null;
  getItemIcon?: (
    item: TreeNodeData,
    isOpen: boolean,
  ) => React.ElementType | null;
  renderItemActions?: (item: TreeNodeData) => React.ReactNode;
}

export function TreePanel({
  title = "Explorer",
  data,
  selectedId,
  className,
  hideHeader = false,
  onFilterClick,
  isFilterActive = false,
  headerBottom,
  onSearch,
  onSelect,
  onCreate,
  onCreateChild,
  onUpdate,
  onDelete,
  disableDelete = false,
  getItemBadge,
  getItemIcon,
  renderItemActions,
}: TreePanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<TreeApi<TreeNodeData>>(null);
  const [dim, setDim] = useState({ width: 0, height: 0 });
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [keyword, setKeyword] = useState("");
  const shouldScrollRef = useRef(false);
  const prevSelectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedId !== prevSelectedIdRef.current) {
      shouldScrollRef.current = true;
      prevSelectedIdRef.current = selectedId;
    }
  }, [selectedId]);

  const handleToggleAll = () => {
    if (isAllExpanded) treeRef.current?.closeAll();
    else treeRef.current?.openAll();
    setIsAllExpanded(!isAllExpanded);
  };

  const handleTriggerSearch = () => {
    if (onSearch) onSearch(keyword);
  };
  const handleClearSearch = () => {
    setKeyword("");
    if (onSearch) onSearch("");
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleTriggerSearch();
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) setDim({ width, height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const treeData = useMemo(() => {
    const format = (items: TreeNodeData[]): TreeNodeData[] =>
      items.map((i) => ({
        ...i,
        id: String(i.id),
        children: i.children ? format(i.children) : undefined,
      }));
    return format(data || []);
  }, [data]);

  useEffect(() => {
    if (treeRef.current && treeData.length > 0) {
      if (keyword.length > 0) setTimeout(() => treeRef.current?.openAll(), 50);
      else if (isAllExpanded) treeRef.current.openAll();
      else treeRef.current.closeAll();
    }
  }, [treeData, keyword, isAllExpanded]);

  useEffect(() => {
    if (
      treeRef.current &&
      selectedId &&
      treeData.length > 0 &&
      shouldScrollRef.current
    ) {
      const ancestors = findAncestorIds(treeData, selectedId);
      if (ancestors) {
        const timer = setTimeout(() => {
          ancestors.forEach((id) => treeRef.current?.open(id));
          treeRef.current?.open(selectedId);
          treeRef.current?.scrollTo(selectedId);
          shouldScrollRef.current = false;
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [treeData, selectedId]);

  return (
    // 🟢 [최외곽] 배경 투명, 패딩 없음, 갭만 유지
    <div className={cn("flex flex-col h-full font-sans gap-3", className)}>
      {/* 🟢 [헤더 벤또 카드] 독립된 라운드 박스 */}
      {!hideHeader && (
        <div className="shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm p-4 flex flex-col gap-3">
          {/* 1줄: 검색 (Full) + 검색버튼 */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="검색"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-9 pr-8 h-9 text-sm bg-slate-50 focus:bg-white transition-all w-full shadow-none border-slate-200 focus:ring-1 focus:ring-indigo-500 rounded-lg"
              />
              {keyword.length > 0 && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleTriggerSearch}
              className="flex-none w-9 h-9 border border-indigo-100 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
            >
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* 2줄: 제목 + 필터 + 액션 */}
          <div className="flex items-center justify-between pt-1">
            <div className="font-bold text-base text-slate-800 px-1">
              {title}
            </div>
            <div className="flex items-center gap-1">
              {onFilterClick && (
                <ToolbarButton
                  icon={Filter}
                  onClick={onFilterClick}
                  title="필터"
                  className={cn(
                    "h-8 w-8 rounded-md",
                    isFilterActive
                      ? "text-indigo-600 bg-indigo-50 border border-indigo-100"
                      : "text-slate-500 hover:bg-slate-100",
                  )}
                />
              )}
              <ToolbarButton
                icon={isAllExpanded ? ChevronsDownUp : ChevronsUpDown}
                onClick={handleToggleAll}
                className="h-8 w-8 rounded-md"
              />
              {(onCreate || onUpdate || onDelete) && (
                <div className="w-px h-3 bg-slate-200 mx-1" />
              )}
              {onCreate && (
                <ToolbarButton
                  icon={Plus}
                  onClick={onCreate}
                  className="text-indigo-600 bg-indigo-50 h-8 w-8 rounded-md"
                />
              )}
              {onCreateChild && selectedId && (
                <ToolbarButton
                  icon={Plus}
                  onClick={onCreateChild}
                  className="text-emerald-600 bg-emerald-50 h-8 w-8 rounded-md"
                />
              )}
              {onUpdate && (
                <ToolbarButton
                  icon={Pencil}
                  onClick={onUpdate}
                  className="h-8 w-8 rounded-md"
                />
              )}
              {onDelete && (
                <ToolbarButton
                  icon={Trash2}
                  onClick={onDelete}
                  disabled={disableDelete}
                  className="text-red-500 h-8 w-8 rounded-md"
                />
              )}
            </div>
          </div>
          {headerBottom && <div className="pt-1">{headerBottom}</div>}
        </div>
      )}

      {/* 🟢 [트리 벤또 카드] 독립된 라운드 박스 */}
      <div className="flex-1 min-h-0 relative bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div ref={containerRef} className="absolute inset-0 p-2">
          {treeData.length > 0 && dim.height > 0 ? (
            <TreePanelContext.Provider
              value={{ getItemBadge, getItemIcon, renderItemActions }}
            >
              <Tree
                ref={treeRef}
                data={treeData}
                selection={selectedId || undefined}
                width={dim.width}
                height={dim.height}
                indent={20}
                rowHeight={34}
                onSelect={(nodes) => nodes.length > 0 && onSelect(nodes[0].id)}
                className="outline-none"
                disableDrag
                disableEdit
              >
                {NodeRenderer}
              </Tree>
            </TreePanelContext.Provider>
          ) : treeData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
              데이터가 없습니다.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
