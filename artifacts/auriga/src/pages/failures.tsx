import { useState } from "react";
import { 
  useListFailures, 
  useCreateFailure, 
  useUpdateFailure, 
  useDeleteFailure,
  getListFailuresQueryKey,
  type FailureInputType,
  type FailureInputSeverity,
  type FailureInputStatus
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
import { Plus, Search, Trash2, Edit } from "lucide-react";

const failureSchema = z.object({
  type: z.enum(["false_positive", "false_negative", "hazard", "distance", "guidance", "memory"]),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  severity: z.enum(["low", "medium", "high", "critical"]),
  status: z.enum(["open", "investigating", "resolved", "wont_fix"]).optional(),
  source: z.string().optional(),
  tags: z.string().optional(),
});

type FailureFormValues = z.infer<typeof failureSchema>;

export function Failures() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: failures, isLoading } = useListFailures();
  
  const createMutation = useCreateFailure();
  const deleteMutation = useDeleteFailure();

  const form = useForm<FailureFormValues>({
    resolver: zodResolver(failureSchema),
    defaultValues: {
      type: "false_positive",
      title: "",
      severity: "low",
      status: "open",
    },
  });

  const onSubmit = (data: FailureFormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFailuresQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this failure record?")) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFailuresQueryKey() });
          },
        }
      );
    }
  };

  const filteredFailures = failures?.filter(f => 
    f.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.id.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary flex items-center gap-2">
          FAILURE_MINING
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> LOG_FAILURE
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary">NEW_FAILURE_RECORD</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">TYPE</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-sm font-mono text-xs border-border">
                            <SelectItem value="false_positive">FALSE_POSITIVE</SelectItem>
                            <SelectItem value="false_negative">FALSE_NEGATIVE</SelectItem>
                            <SelectItem value="hazard">HAZARD</SelectItem>
                            <SelectItem value="distance">DISTANCE</SelectItem>
                            <SelectItem value="guidance">GUIDANCE</SelectItem>
                            <SelectItem value="memory">MEMORY</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="severity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">SEVERITY</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                              <SelectValue placeholder="Select severity" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-sm font-mono text-xs border-border">
                            <SelectItem value="low">LOW</SelectItem>
                            <SelectItem value="medium">MEDIUM</SelectItem>
                            <SelectItem value="high">HIGH</SelectItem>
                            <SelectItem value="critical">CRITICAL</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">TITLE</FormLabel>
                      <FormControl>
                        <Input placeholder="Short description of the failure" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">DESCRIPTION</FormLabel>
                      <FormControl>
                        <Input placeholder="Detailed observation" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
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
          placeholder="Search by ID or Title..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border-0 bg-transparent focus-visible:ring-0 font-mono text-sm rounded-none"
        />
      </div>

      <div className="flex-1 rounded-sm border border-border bg-card overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur">
            <TableRow className="border-border">
              <TableHead className="font-mono text-[10px] text-muted-foreground">ID</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TYPE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">SEVERITY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">STATUS</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 font-mono text-sm text-primary animate-pulse">
                  LOADING_RECORDS...
                </TableCell>
              </TableRow>
            ) : filteredFailures?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 font-mono text-sm text-muted-foreground">
                  NO_RECORDS_FOUND
                </TableCell>
              </TableRow>
            ) : (
              filteredFailures?.map((failure) => (
                <TableRow key={failure.id} className="border-border hover:bg-muted/20 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground">#{failure.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none border-primary/30 text-primary uppercase bg-primary/5">
                      {failure.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{failure.title}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      className={`font-mono text-[10px] rounded-none uppercase ${
                        failure.severity === 'critical' ? 'border-destructive text-destructive bg-destructive/10' : 
                        failure.severity === 'high' ? 'border-orange-500 text-orange-500 bg-orange-500/10' : 
                        'border-border text-muted-foreground'
                      }`}
                    >
                      {failure.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
                      {failure.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-sm" onClick={() => handleDelete(failure.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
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
