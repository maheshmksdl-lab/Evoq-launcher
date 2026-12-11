"use client"

import { Building2, ChevronDown, Factory, HardHat, HeartPulse, Hotel, Landmark, LayoutGrid, Wrench } from "lucide-react"
import { industries, type Industry } from "@/lib/industries"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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

/** Checkbox and radio items show their tick in the brand colour. */
export const filterCheckClass =
  "[&_[data-slot=dropdown-menu-checkbox-item-indicator]]:text-evoq-interactive [&_[data-slot=dropdown-menu-radio-item-indicator]]:text-evoq-interactive"

/** The radio group's value for "All Industries"; the menu reports it as null. */
const ALL = "all"

type Props = {
  /** The one selected industry, or null for all industries. */
  value: Industry | null
  onChange: (value: Industry | null) => void
  /** Apps in the catalog per industry, and `all` for the whole catalog. */
  counts: Record<Industry | "all", number>
  /** Apps in the selected industry. */
  selectedCount: number
}

/** Single-select: picking an industry replaces the previous one and closes the menu. */
export function IndustryMenu({ value, onChange, counts, selectedCount }: Props) {
  const active = value !== null
  const selectedName = industries.find(({ id }) => id === value)?.name

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={active ? `Industry: ${selectedName}` : "Industry: all industries"}
        title={selectedName}
        className={filterTriggerClass(active)}
      >
        <Building2 className="size-3.5 shrink-0" />
        <span className="truncate">{selectedName ?? "All Industries"}</span>
        {active && <span className="text-primary-foreground/70 ml-auto tabular-nums">{selectedCount}</span>}
        <ChevronDown className={cn("size-3.5 shrink-0 transition-transform in-data-popup-open:rotate-180", !active && "ml-auto")} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-80 rounded-none p-1.5">
        <DropdownMenuRadioGroup
          value={value ?? ALL}
          onValueChange={(next: Industry | typeof ALL) => onChange(next === ALL ? null : next)}
        >
          <DropdownMenuLabel className="label-mono px-2 pt-1.5 pb-2 text-[10px]">Industries</DropdownMenuLabel>
          {industries.map(({ id, name, sub }) => {
            const Icon = icons[id]
            const selected = value === id
            return (
              <DropdownMenuRadioItem
                key={id}
                value={id}
                closeOnClick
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
              </DropdownMenuRadioItem>
            )
          })}
          <DropdownMenuSeparator />
          <DropdownMenuRadioItem
            value={ALL}
            closeOnClick
            className={cn("gap-3 rounded-none px-2 py-2 pr-8", filterCheckClass, !active && "bg-accent")}
          >
            <span className="text-evoq-interactive dark:text-evoq-bright flex size-8 shrink-0 items-center justify-center">
              <LayoutGrid className="size-4" />
            </span>
            <span className="text-evoq-interactive dark:text-evoq-bright flex-1 text-sm font-semibold">All Industries</span>
            <span className="text-muted-foreground text-xs tabular-nums">{counts.all}</span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
