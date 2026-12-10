"use client"

import { Building2, ChevronDown, Factory, HardHat, HeartPulse, Hotel, Landmark, LayoutGrid, Wrench } from "lucide-react"
import { industries, type Industry } from "@/lib/industries"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const icons: Record<Industry, typeof Factory> = {
  healthcare: HeartPulse,
  manufacturing: Factory,
  hospitality: Hotel,
  "field-service": Wrench,
  "financial-services": Landmark,
  construction: HardHat,
}

/*
 * Shared by both industry filters. The width is fixed so a longer label never resizes the
 * trigger: a resize would shift the row and make the open menu jump after its anchor.
 */
export const filterTriggerClass = (active: boolean) =>
  cn(
    "label-mono focus-visible:ring-ring/60 inline-flex h-8 w-full shrink-0 items-center gap-1.5 border px-3 text-[10px] transition-colors outline-none focus-visible:ring-3 sm:w-60",
    "disabled:cursor-not-allowed disabled:opacity-50",
    active
      ? "bg-primary border-primary text-primary-foreground"
      : "bg-surface text-muted-foreground hover:text-foreground border-border data-popup-open:border-primary data-popup-open:text-foreground",
  )

/** Checkbox items keep the brand check colour of the single-select menu. */
export const filterCheckClass = "[&_[data-slot=dropdown-menu-checkbox-item-indicator]]:text-evoq-interactive"

type Props = {
  value: readonly Industry[]
  onChange: (value: Industry[]) => void
  /** Apps in the catalog per industry, and `all` for the whole catalog. */
  counts: Record<Industry | "all", number>
  /** Apps across the selected industries, without repeats. */
  selectedCount: number
}

export function IndustryMenu({ value, onChange, counts, selectedCount }: Props) {
  const active = value.length > 0
  const names = industries.filter(({ id }) => value.includes(id)).map(({ name }) => name)

  // Keep catalog order, whatever order the industries were ticked in.
  const toggle = (id: Industry, checked: boolean) =>
    onChange(industries.map((industry) => industry.id).filter((i) => (i === id ? checked : value.includes(i))))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={active ? `Industry: ${names.join(", ")}` : "Industry: all industries"}
        title={active ? names.join(", ") : undefined}
        className={filterTriggerClass(active)}
      >
        <Building2 className="size-3.5 shrink-0" />
        <span className="truncate">{active ? names[0] : "All Industries"}</span>
        {names.length > 1 && <span className="shrink-0">+{names.length - 1}</span>}
        {active && <span className="text-primary-foreground/70 ml-auto tabular-nums">{selectedCount}</span>}
        <ChevronDown className={cn("size-3.5 shrink-0 transition-transform in-data-popup-open:rotate-180", !active && "ml-auto")} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-80 rounded-none p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="label-mono px-2 pt-1.5 pb-2 text-[10px]">Industries</DropdownMenuLabel>
          {industries.map(({ id, name, sub }) => {
            const Icon = icons[id]
            const selected = value.includes(id)
            return (
              <DropdownMenuCheckboxItem
                key={id}
                checked={selected}
                onCheckedChange={(checked) => toggle(id, checked)}
                className={cn("items-start gap-3 rounded-none px-2 py-2 pr-8", filterCheckClass, selected && "bg-accent")}
              >
                <span className="bg-evoq-soft text-evoq-indigo dark:bg-evoq-indigo/30 dark:text-evoq-tint flex size-8 shrink-0 items-center justify-center">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-foreground block text-sm leading-snug font-medium">{name}</span>
                  <span className="text-muted-foreground block text-xs">{sub}</span>
                </span>
                <span className="text-muted-foreground mt-0.5 text-xs tabular-nums">{counts[id]}</span>
              </DropdownMenuCheckboxItem>
            )
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={!active}
          onCheckedChange={() => onChange([])}
          className={cn("gap-3 rounded-none px-2 py-2 pr-8", filterCheckClass, !active && "bg-accent")}
        >
          <span className="text-evoq-interactive dark:text-evoq-bright flex size-8 shrink-0 items-center justify-center">
            <LayoutGrid className="size-4" />
          </span>
          <span className="text-evoq-interactive dark:text-evoq-bright flex-1 text-sm font-semibold">All Industries</span>
          <span className="text-muted-foreground text-xs tabular-nums">{counts.all}</span>
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
