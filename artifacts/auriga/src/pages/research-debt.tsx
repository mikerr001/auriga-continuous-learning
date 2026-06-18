import { useState } from "react";
import { 
  useListResearchDebt, 
  useCreateResearchDebt, 
  useDeleteResearchDebt,
  getListResearchDebtQueryKey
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
import { Plus, Search, Trash2 } from "lucide-react";

const debtSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["open", "in_progress", "closed"]).optional(),
  priority: z.enum(["critical", "high", "medium", "low"]),
  area: z.string().optional(),
  recommendation: z.string().optional(),
});

type DebtFormValues = z.infer<typeof debtSchema>;

export function ResearchDebt() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: debts, isLoading } = useListResearchDebt();
  
  const createMutation = useCreateResearchDebt();
  const deleteMutation = useDeleteResearchDebt();

  const form = useForm<DebtFormValues>({
    resolver: zodResolver(debtSchema),
    defaultValues: {
      title: "",
      status: "open",
      priority: "medium",
    },
  });

  const onSubmit = (data: DebtFormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListResearchDebtQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this debt item?")) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListResearchDebtQueryKey() });
          },
        }
      );
    }
  };

  const filtered = debts?.filter(d => 
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.id.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          RESEARCH_DEBT
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> LOG_DEBT
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary">NEW_DEBT_ITEM</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">TITLE</FormLabel>
                      <FormControl>
                        <Input placeholder="Describe the debt..." className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">PRIORITY</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                              <SelectValue placeholder="Select priority" />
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
                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">AREA</FormLabel>
                        <FormControl>
                          <Input placeholder="E.g. Model Architecture" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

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
          placeholder="Search debt..." 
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
              <TableHead className="font-mono text-[10px] text-muted-foreground">PRIORITY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">AREA</TableHead>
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
            ) : filtered?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 font-mono text-sm text-muted-foreground">
                  NO_RECORDS_FOUND
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((item) => (
                <TableRow key={item.id} className="border-border hover:bg-muted/20 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground">#{item.id}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      className={`font-mono text-[10px] rounded-none uppercase ${
                        item.priority === 'critical' ? 'border-destructive text-destructive bg-destructive/10' : 
                        item.priority === 'high' ? 'border-orange-500 text-orange-500 bg-orange-500/10' : 
                        'border-border text-muted-foreground'
                      }`}
                    >
                      {item.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{item.title}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{item.area || '—'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-sm" onClick={() => handleDelete(item.id)}>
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
