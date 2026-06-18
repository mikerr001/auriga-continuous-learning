import { useState } from "react";
import { 
  useListModels, 
  useCreateModelVersion,
  getListModelsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, GitCommit } from "lucide-react";

const schema = z.object({
  version: z.string().min(1, "Version is required"),
  status: z.enum(["training", "staged", "deployed", "deprecated"]).optional(),
  accuracyScore: z.coerce.number().min(0).max(1),
  latencyMs: z.coerce.number().min(0),
  safetyScore: z.coerce.number().min(0).max(1),
  releasedAt: z.string().min(1, "Release date is required"),
});

type FormValues = z.infer<typeof schema>;

export function Models() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: items, isLoading } = useListModels();
  const createMutation = useCreateModelVersion();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      version: "",
      status: "training",
      accuracyScore: 0.9,
      latencyMs: 150,
      safetyScore: 0.95,
      releasedAt: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(
      { data: { ...data, releasedAt: new Date(data.releasedAt).toISOString() } as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListModelsQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const filtered = items?.filter(item => 
    item.version.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          MODEL_REGISTRY
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> REGISTER_MODEL
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary flex items-center gap-2">
                <GitCommit className="w-4 h-4" /> NEW_MODEL_VERSION
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="version"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">VERSION</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. v2.4.1" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">STATUS</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-sm font-mono text-xs border-border">
                            <SelectItem value="training">TRAINING</SelectItem>
                            <SelectItem value="staged">STAGED</SelectItem>
                            <SelectItem value="deployed">DEPLOYED</SelectItem>
                            <SelectItem value="deprecated">DEPRECATED</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <FormField control={form.control} name="accuracyScore" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-xs text-muted-foreground">ACCURACY</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="latencyMs" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-xs text-muted-foreground">LATENCY (ms)</FormLabel><FormControl><Input type="number" className="font-mono text-sm rounded-sm bg-background border-border" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="safetyScore" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-xs text-muted-foreground">SAFETY</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>

                <FormField
                  control={form.control}
                  name="releasedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">RELEASE_DATE</FormLabel>
                      <FormControl>
                        <Input type="date" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending} className="font-mono text-xs rounded-sm">
                    {createMutation.isPending ? "SAVING..." : "SAVE_RECORD"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 bg-card border border-border p-2 rounded-sm">
        <Search className="w-4 h-4 text-muted-foreground ml-2" />
        <Input 
          placeholder="Search versions..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border-0 bg-transparent focus-visible:ring-0 font-mono text-sm rounded-none"
        />
      </div>

      <div className="flex-1 rounded-sm border border-border bg-card overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur">
            <TableRow className="border-border">
              <TableHead className="font-mono text-[10px] text-muted-foreground">VERSION</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">RELEASED</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">ACCURACY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">LATENCY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">SAFETY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right">STATUS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 font-mono text-sm text-primary animate-pulse">
                  LOADING_RECORDS...
                </TableCell>
              </TableRow>
            ) : filtered?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 font-mono text-sm text-muted-foreground">
                  NO_RECORDS_FOUND
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((item) => (
                <TableRow key={item.id} className="border-border hover:bg-muted/20 transition-colors">
                  <TableCell className="font-mono text-sm font-bold text-primary">{item.version}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {new Date(item.releasedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{(item.accuracyScore * 100).toFixed(1)}%</TableCell>
                  <TableCell className="font-mono text-sm">{item.latencyMs}ms</TableCell>
                  <TableCell className="font-mono text-sm">{(item.safetyScore * 100).toFixed(1)}%</TableCell>
                  <TableCell className="text-right">
                    <Badge 
                      variant="outline"
                      className={`font-mono text-[10px] rounded-none uppercase ${
                        item.status === 'deployed' ? 'border-primary text-primary bg-primary/10' : 
                        item.status === 'training' ? 'border-orange-500 text-orange-500 bg-orange-500/10' : 
                        'border-border text-muted-foreground'
                      }`}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
