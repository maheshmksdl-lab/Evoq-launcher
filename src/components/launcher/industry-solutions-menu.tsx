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
  /** The solutions of every selected industry, merged by name; empty until an industry is chosen. */
  solutions: readonly IndustrySolution[]
  value: readonly string[]
  onChange: (value: string[]) => void
  /** Apps in the catalog per solution name. */
  counts: Record<string, number>
}

/** Multi-select of the selected industries' solutions; the menu stays open while ticking. */
export function IndustrySolutionsMenu({ solutions, value, onChange, counts }: Props) {
  const disabled = solutions.length === 0
  const active = value.length > 0

  // Keep the menu's order, whatever order the solutions were ticked in.
  const toggle = (name: string, checked: boolean) =>
    onChange(solutions.map((s) => s.name).filter((n) => (n === name ? checked : value.includes(n))))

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
        <DropdownMenuContent align="end" sideOffset={6} className="w-80 rounded-none p-1.5">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="label-mono px-2 pt-1.5 pb-2 text-[10px]">Industry Solutions</DropdownMenuLabel>
            {solutions.map(({ name }) => {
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
            })}
          </DropdownMenuGroup>
          {active && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onChange([])} className="gap-3 rounded-none px-2 py-2">
                <X className="text-evoq-interactive dark:text-evoq-bright size-4" />
                <span className="text-evoq-interactive dark:text-evoq-bright flex-1 text-sm font-semibold">Clear selection</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  )
}
