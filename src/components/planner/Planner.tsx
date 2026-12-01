import { useMemo, useState } from "react";
import { computeStudio, initialState, type StudioState } from "@/lib/planner/model";
import { About, Limitations, Method } from "./Method";
import { ContextSection, Intro, NoticeBar } from "./Intro";
import { Studio } from "./Studio";
import type { ModuleId } from "./studio-types";

export function Planner({ module, onModuleChange }: { module: ModuleId; onModuleChange: (m: ModuleId) => void }) {
  const [state, setState] = useState<StudioState>(initialState);
  const result = useMemo(() => computeStudio(state), [state]);
  return (
    <div className="min-h-screen bg-background">
      <NoticeBar />
      <Intro />
      <main>
        <Studio module={module} onModuleChange={onModuleChange} state={state} setState={setState} result={result} />
        <ContextSection
          onOpenModule={(m) => {
            onModuleChange(m);
            document.getElementById("studio-tabs")?.scrollIntoView({ block: "start" });
          }}
        />
        <Method state={state} result={result} />
        <Limitations />
      </main>
      <About />
    </div>
  );
}
