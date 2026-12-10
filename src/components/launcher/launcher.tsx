"use client"

import { useDeferredValue, useMemo, useState } from "react"
import { SearchX } from "lucide-react"
import { industries, INDUSTRY_APPS, solutionsOf, type Industry } from "@/lib/industries"
import { useManagedApps } from "@/lib/queries/apps"
import type { LauncherApp, SortKey } from "@/lib/schemas/app"
import { Skeleton } from "@/components/ui/skeleton"
import { AppCard } from "./app-card"
import { AppDetailsDialog } from "./app-details-dialog"
import { AppRow, rowGrid } from "./app-row"
import { CategoryFilter, type CategoryFilterValue } from "./category-filter"
import { StatusBar, TitleBar, Toolbar } from "./chrome"

const sorters: Record<SortKey, (a: LauncherApp, b: LauncherApp) => number> = {
  "name-asc": (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name),
  category: (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
}

const countIn = (ids: ReadonlySet<string>, appIds: Iterable<string>) => [...appIds].filter((appId) => ids.has(appId)).length

const gridCols ="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"

export function Launcher() {
  const { data, isPending, isFetching, error, localError, refetch, refreshLocalState } = useManagedApps()
  const [sort, setSort] = useState<SortKey>("name-asc")
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<CategoryFilterValue>("All")
  const [selectedIndustries, setSelectedIndustries] = useState<Industry[]>([])
  const [solutions, setSolutions] = useState<string[]>([])
  // The solutions on offer are those of the selected industries; ticked ones that no longer are, drop out.
  const availableSolutions = useMemo(() => solutionsOf(selectedIndustries), [selectedIndustries])
  const changeIndustries = (next: Industry[]) => {
    const remaining = new Set(solutionsOf(next).map(({ name }) => name))
    setSelectedIndustries(next)
    setSolutions((prev) => prev.filter((name) => remaining.has(name)))
  }
  const filterLabel =
    [
      category !== "All" ? category : undefined,
      selectedIndustries.length > 0
        ? industries.filter(({ id }) => selectedIndustries.includes(id)).map(({ name }) => name).join(", ")
        : undefined,
      solutions.length > 0 ? solutions.join(", ") : undefined,
    ]
      .filter((label): label is string => Boolean(label))
      .join(" / ") || category
  const [view, setView] = useState<"grid" | "list">("grid")
  const [selected, setSelected] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const openDetails = (id: string | null) => {
    setOpenId(id)
    if (id) setSelected(id)
  }
  const query = useDeferredValue(search)

  const all = useMemo(() => data?.apps ?? [], [data])

  // null means "not filtering"; otherwise the union of the selected industries' / solutions' apps.
  const industryApps = useMemo(
    () => (selectedIndustries.length > 0 ? new Set(selectedIndustries.flatMap((id) => INDUSTRY_APPS[id])) : null),
    [selectedIndustries],
  )
  const solutionApps = useMemo(
    () =>
      solutions.length > 0
        ? new Set(availableSolutions.filter(({ name }) => solutions.includes(name)).flatMap(({ appIds }) => appIds))
        : null,
    [availableSolutions, solutions],
  )

  // app id → solution names to show on its card: the ticked ones, or all of the selected industries'.
  const cardSolutions = useMemo(() => {
    const byApp = new Map<string, string[]>()
    for (const { name, appIds } of availableSolutions) {
      if (solutions.length > 0 && !solutions.includes(name)) continue
      for (const appId of appIds) byApp.set(appId, [...(byApp.get(appId) ?? []), name])
    }
    return byApp
  }, [availableSolutions, solutions])

  const apps = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = all.filter(
      (a) =>
        (category === "All" || a.category === category) &&
        (!industryApps || industryApps.has(a.id)) &&
        (!solutionApps || solutionApps.has(a.id)) &&
        (!q ||
          [a.name, a.tagline, a.description, a.category, a.agent?.name ?? "", a.agent?.role ?? ""].some((f) => f.toLowerCase().includes(q))),
    )
    return list.sort(sorters[sort])
  }, [all, query, sort, category, industryApps, solutionApps])

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilterValue, number> = { All: all.length, Growth: 0, Operations: 0, People: 0, Finance: 0, Platform: 0, AI: 0 }
    for (const a of all) {
      if (a.category !== "Solutions") counts[a.category]++
    }
    return counts
  }, [all])

  // Counts only include apps that have a card in the catalog (the matrix also names apps not shipped yet).
  const catalogIds = useMemo(() => new Set(all.map((app) => app.id)), [all])

  const industryCounts = useMemo(() => {
    const counts = Object.fromEntries(industries.map(({ id }) => [id, countIn(catalogIds, INDUSTRY_APPS[id])])) as Record<Industry | "all", number>
    counts.all = all.length
    return counts
  }, [all, catalogIds])

  const solutionCounts = useMemo(
    () => Object.fromEntries(availableSolutions.map(({ name, appIds }) => [name, countIn(catalogIds, appIds)])),
    [availableSolutions, catalogIds],
  )

  const subscribed = all.filter((a) => a.status === "installed" || a.status === "update").length
  const updates = all.filter((a) => a.status === "update").length
  const catalogError = error ?? localError

  return (
    <div className="flex h-dvh flex-col">
      <TitleBar />

      <Toolbar
        sort={sort}
        onSort={setSort}
        search={search}
        onSearch={setSearch}
        view={view}
        onView={setView}
        onRefresh={() => refetch()}
        refreshing={isFetching}
      />

      <CategoryFilter
        value={category}
        onChange={setCategory}
        counts={categoryCounts}
        industry={{
          value: selectedIndustries,
          onChange: changeIndustries,
          counts: industryCounts,
          selectedCount: industryApps ? countIn(catalogIds, industryApps) : all.length,
        }}
        solutions={{ solutions: availableSolutions, value: solutions, onChange: setSolutions, counts: solutionCounts }}
      />

      {/* A stable gutter keeps the grid's width when filtering makes the scrollbar come and go. */}
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 [scrollbar-gutter:stable]">
        {catalogError ? (
          <div className="flex flex-col items-start gap-3 border p-6 text-sm">
            <p className="text-destructive">{catalogError.message}</p>
            <button
              type="button"
              onClick={() => (localError ? refreshLocalState() : refetch())}
              className="label-mono bg-primary text-primary-foreground h-9 px-4"
            >
              Try again
            </button>
          </div>
        ) : isPending ? (
          <div className={`${gridCols} border-t border-l`}>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="flex flex-col gap-4 border-r border-b p-5">
                <Skeleton className="h-4 w-20 rounded-none" />
                <div className="flex gap-3.5">
                  <Skeleton className="size-14 rounded-md" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-5 w-2/3 rounded-none" />
                    <Skeleton className="h-4 w-1/2 rounded-none" />
                  </div>
                </div>
                <Skeleton className="h-16 rounded-none" />
                <Skeleton className="h-9 rounded-none" />
              </div>
            ))}
          </div>
        ) : apps.length === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center gap-2 border py-20 text-sm">
            <SearchX className="size-6" />
            {search ? (
              <>No apps match &quot;{search}&quot;{filterLabel !== "All" && <> in {filterLabel}</>}.</>
            ) : (
              <>No apps in {filterLabel}.</>
            )}
          </div>
        ) : view === "grid" ? (
          <div className={`${gridCols} border-t border-l`}>
            {apps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                selected={selected === app.id}
                onSelect={() => openDetails(app.id)}
                solutions={cardSolutions.get(app.id)}
              />
            ))}
          </div>
        ) : (
          <div role="table" aria-label="EVOQ apps" className="border-x border-t">
            <div role="row" className={`${rowGrid} label-mono text-muted-foreground bg-surface h-9 border-b text-[10px]`}>
              <span role="columnheader">App</span>
              <span role="columnheader" className="hidden md:block">Category</span>
              <span role="columnheader" className="hidden md:block">Version</span>
              <span role="columnheader" className="hidden md:block">Updated</span>
              <span role="columnheader" className="hidden md:block">AI agent</span>
              <span role="columnheader" className="sr-only">Actions</span>
            </div>
            {apps.map((app) => (
              <AppRow key={app.id} app={app} selected={selected === app.id} onSelect={() => openDetails(app.id)} />
            ))}
          </div>
        )}
      </main>

      <AppDetailsDialog apps={apps} openId={openId} onOpenChange={openDetails} />

      <StatusBar checkedAt={data?.checkedAt} total={all.length} subscribed={subscribed} updates={updates} />
    </div>
  )
}
