"use client"

import { ChevronDown, ListChecks, X } from "lucide-react"
import type { IndustrySolution } from "@/lib/industries"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { filterCheckClass, filterTriggerClass } from "./industry-menu"

type Props = {
  /** The selected industry's solutions; empty until an industry is chosen. */
  solutions: readonly IndustrySolution[]
  value: readonly string[]
  onChange: (value: string[]) => void
  /** Apps in the catalog per solution name. */
  counts: Record<string, number>
}

type Column = { label: string; solutions: IndustrySolution[] }

/** The solutions split by their group, in first-seen order; null when the industry has no groups. */
function columnsOf(solutions: readonly IndustrySolution[]): Column[] | null {
  if (!solutions.some(({ group }) => group)) return null
  const columns = new Map<string, IndustrySolution[]>()
  for (const solution of solutions) {
    const label = solution.group ?? "Other"
    columns.set(label, [...(columns.get(label) ?? []), solution])
  }
  return [...columns].map(([label, items]) => ({ label, solutions: items }))
}

/** Multi-select of the selected industry's solutions; the menu stays open while ticking. */
export function IndustrySolutionsMenu({ solutions, value, onChange, counts }: Props) {
  const disabled = solutions.length === 0
  const active = value.length > 0
  const columns = columnsOf(solutions)

  // Keep the menu's order, whatever order the solutions were ticked in.
  const toggle = (name: string, checked: boolean) =>
    onChange(solutions.map((s) => s.name).filter((n) => (n === name ? checked : value.includes(n))))

  const item = ({ name }: IndustrySolution) => {
    const selected = value.includes(name)
    return (
      <DropdownMenuCheckboxItem
        key={name}
        checked={selected}
        onCheckedChange={(checked) => toggle(name, checked)}
        className={cn("gap-3 rounded-none px-2 py-2 pr-8", filterCheckClass, selected && "bg-accent")}
      >
        <span className="text-foreground min-w-0 flex-1 text-sm leading-snug font-medium">{name}</span>
        <span className="text-muted-foreground text-xs tabular-nums">{counts[name] ?? 0}</span>
      </DropdownMenuCheckboxItem>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={disabled ? "Industry Solutions: select an industry first" : `Industry Solutions: ${active ? value.join(", ") : "all"}`}
        title={active ? value.join(", ") : undefined}
        className={filterTriggerClass(active)}
      >
        <ListChecks className="size-3.5 shrink-0" />
        <span className="truncate">{disabled ? "Select an industry" : active ? value[0] : "All Solutions"}</span>
        {value.length > 1 && <span className="shrink-0">+{value.length - 1}</span>}
        <ChevronDown className="ml-auto size-3.5 shrink-0 transition-transform in-data-popup-open:rotate-180" />
      </DropdownMenuTrigger>
      {!disabled && (
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          // Fixed widths, so ticking never resizes the menu: three columns from md up, one below.
          className={cn(
            "rounded-none p-1.5",
            columns ? "w-[min(24rem,calc(100vw-1.5rem))] md:w-[min(48rem,calc(100vw-1.5rem))]" : "w-80",
          )}
        >
          {columns ? (
            <>
              <div aria-hidden className="label-mono text-muted-foreground px-2 pt-1.5 pb-2 text-[10px]">
                Industry Solutions
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3">
                {columns.map(({ label, solutions: items }) => (
                  <DropdownMenuGroup
                    key={label}
                    className="border-border min-w-0 not-first:mt-1.5 not-first:border-t not-first:pt-1.5 md:not-first:mt-0 md:not-first:border-t-0 md:not-first:border-l md:not-first:pt-0 md:not-first:pl-1.5 md:not-last:pr-1.5"
                  >
                    <DropdownMenuLabel className="label-mono text-evoq-interactive dark:text-evoq-bright px-2 pt-1 pb-1.5 text-[10px] font-semibold">
                      {label}
                    </DropdownMenuLabel>
                    {items.map(item)}
                  </DropdownMenuGroup>
                ))}
              </div>
            </>
          ) : (
            <DropdownMenuGroup>
              <DropdownMenuLabel className="label-mono px-2 pt-1.5 pb-2 text-[10px]">Industry Solutions</DropdownMenuLabel>
              {solutions.map(item)}
            </DropdownMenuGroup>
          )}
          {/* Always rendered (disabled when nothing is ticked) so the first tick doesn't grow the menu. */}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!active} onClick={() => onChange([])} className="gap-3 rounded-none px-2 py-2">
            <X className="text-evoq-interactive dark:text-evoq-bright size-4" />
            <span className="text-evoq-interactive dark:text-evoq-bright flex-1 text-sm font-semibold">Clear selection</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  )
}
