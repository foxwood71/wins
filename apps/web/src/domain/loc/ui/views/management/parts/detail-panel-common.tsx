import { Switch } from "@/shared/components/ui/switch";
import { Textarea } from "@/shared/components/ui/textarea";
import { FormField } from "@/shared/components/layout/app-content";
import { cva } from "class-variance-authority"; // 설치하신 CVA 사용

// 🎨 CVA: 상태 텍스트 스타일 정의
const statusTextVariants = cva("text-sm font-medium", {
  variants: {
    status: {
      active: "text-emerald-600", // 운영 중 (초록)
      inactive: "text-slate-500", // 중지 (회색)
      danger: "text-rose-600", // 통제 구역 (빨강)
    },
  },
  defaultVariants: {
    status: "inactive",
  },
});

// 1. 공통 컴포넌트: 상태 스위치 행 (Status Row)
interface DetailStatusRowProps {
  label: string;
  isActive: boolean;
  isEditable: boolean;
  activeText?: string;
  inactiveText?: string;
  dangerMode?: boolean; // true면 빨간색(통제구역 등) 모드
  onChange?: (val: boolean) => void;
}

export function DetailStatusRow({
  label,
  isActive,
  isEditable,
  activeText = "사용 중",
  inactiveText = "사용 중지",
  dangerMode = false,
  onChange,
}: DetailStatusRowProps) {
  // 상태에 따른 스타일 키 결정
  const status = isActive ? (dangerMode ? "danger" : "active") : "inactive";

  return (
    <FormField label={label}>
      <div className="flex items-center gap-3 h-10">
        <span className={statusTextVariants({ status })}>
          {isActive ? activeText : inactiveText}
        </span>
        {isEditable && onChange && (
          <Switch
            checked={isActive}
            onCheckedChange={onChange}
            className={dangerMode ? "data-[state=checked]:bg-rose-500" : ""}
          />
        )}
      </div>
    </FormField>
  );
}

// 2. 공통 컴포넌트: 설명 입력창 (Description Field)
interface DetailDescriptionFieldProps {
  value: string | undefined | null;
  onChange: (val: string) => void;
  isEditable: boolean;
  label?: string;
}

export function DetailDescriptionField({
  value,
  onChange,
  isEditable,
  label = "설명 / 메모",
}: DetailDescriptionFieldProps) {
  return (
    <FormField label={label}>
      <Textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={!isEditable}
        className="resize-none min-h-[80px]"
      />
    </FormField>
  );
}
