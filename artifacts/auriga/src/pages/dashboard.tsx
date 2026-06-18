import { 
  useGetDashboardSummary, 
  useGetFailureBreakdown,
  useGetTopImprovements,
  useGetModelEvolution,
  useGetDebtBreakdown,
  useListObservations
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar, AreaChart, Area, ComposedChart
} from "recharts";
import { Activity, AlertTriangle, GitCommit } from "lucide-react";

export function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: failureBreakdown } = useGetFailureBreakdown();
  const { data: topImprovements } = useGetTopImprovements();
  const { data: modelEvolution } = useGetModelEvolution();
  const { data: debtBreakdown } = useGetDebtBreakdown();
  const { data: observations } = useListObservations({ limit: 5 } as any); // Assuming limit param or just slicing

  if (loadingSummary) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-primary animate-pulse">
          <Activity className="w-8 h-8" />
          <span className="font-mono text-sm tracking-widest">INITIALIZING_SYSTEMS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary flex items-center gap-2">
          <Activity className="w-5 h-5" /> COMMAND_CENTER
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard title="OPEN_FAILURES" value={summary?.openFailures || 0} total={summary?.totalFailures} alert={summary?.openFailures ? summary.openFailures > 10 : false} />
        <MetricCard title="CRITICAL_DEBT" value={summary?.criticalDebt || 0} total={summary?.openResearchDebt} alert={summary?.criticalDebt ? summary.criticalDebt > 0 : false} />
        <MetricCard title="ACTIVE_EXPERIMENTS" value={summary?.activeExperiments || 0} />
        <MetricCard title="PENDING_SIMULATIONS" value={summary?.pendingSimulations || 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 bg-card border-border rounded-sm shadow-none">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-xs font-mono text-muted-foreground uppercase flex items-center gap-2">
              <GitCommit className="w-3 h-3" /> MODEL_EVOLUTION
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={modelEvolution || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="version" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val * 100).toFixed(0)}%`} />
                <YAxis yAxisId="right" orientation="right" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '2px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }} />
                <Area yAxisId="left" type="monotone" dataKey="accuracyScore" name="Accuracy" fill="hsl(var(--primary)/0.1)" stroke="hsl(var(--primary))" />
                <Line yAxisId="left" type="monotone" dataKey="safetyScore" name="Safety" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 2 }} />
                <Line yAxisId="right" type="monotone" dataKey="latencyMs" name="Latency (ms)" stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border rounded-sm shadow-none">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-xs font-mono text-muted-foreground uppercase flex items-center gap-2">
              <AlertTriangle className="w-3 h-3" /> FAILURE_DISTRIBUTION
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={failureBreakdown || []} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} hide />
                <YAxis dataKey="type" type="category" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip 
                  cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '2px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 2, 2, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border rounded-sm shadow-none">
          <CardHeader className="pb-2 border-b border-border/50 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-mono text-muted-foreground uppercase">TOP_IMPROVEMENT_CANDIDATES</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {topImprovements?.slice(0, 5).map(item => (
                <div key={item.id} className="p-4 hover:bg-muted/10 transition-colors flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-sm truncate text-foreground">{item.title}</div>
                    <div className="text-xs font-mono text-muted-foreground mt-1 flex gap-3">
                      <span>Impact: {item.impactScore}</span>
                      <span>Risk: {item.riskScore}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="text-xs font-mono text-muted-foreground mb-1">SCORE</div>
                    <div className="font-mono font-bold text-primary">{item.priorityScore.toFixed(1)}</div>
                  </div>
                </div>
              ))}
              {!topImprovements?.length && (
                <div className="p-8 text-center text-xs font-mono text-muted-foreground">NO_CANDIDATES_FOUND</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border rounded-sm shadow-none">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-xs font-mono text-muted-foreground uppercase">RECENT_OBSERVATIONS</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {observations?.slice(0, 5).map(obs => (
                <div key={obs.id} className="p-4 hover:bg-muted/10 transition-colors flex gap-4">
                  <div className="mt-1">
                    <div className={`w-2 h-2 rounded-full ${
                      obs.severity === 'critical' ? 'bg-destructive shadow-[0_0_8px_hsl(var(--destructive))]' :
                      obs.severity === 'warning' ? 'bg-orange-500' : 'bg-primary'
                    }`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="font-mono text-[9px] rounded-none px-1 py-0 h-4 border-border text-muted-foreground uppercase">
                        {obs.source.replace('_', ' ')}
                      </Badge>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {new Date(obs.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    <div className="font-mono text-sm text-foreground">{obs.title}</div>
                  </div>
                </div>
              ))}
              {!observations?.length && (
                <div className="p-8 text-center text-xs font-mono text-muted-foreground">NO_OBSERVATIONS_FOUND</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, total, alert }: { title: string; value: number | string; total?: number; alert?: boolean }) {
  return (
    <Card className={`bg-card border-border rounded-sm shadow-none relative overflow-hidden ${alert ? 'border-destructive/50' : ''}`}>
      {alert && <div className="absolute top-0 left-0 w-full h-1 bg-destructive animate-pulse" />}
      <CardHeader className="pb-2">
        <CardTitle className={`text-[10px] font-mono uppercase tracking-wider ${alert ? 'text-destructive' : 'text-muted-foreground'}`}>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className={`text-3xl font-mono font-bold ${alert ? 'text-destructive' : 'text-foreground'}`}>{value}</div>
          {total !== undefined && (
            <div className="text-xs font-mono text-muted-foreground">/ {total}</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
