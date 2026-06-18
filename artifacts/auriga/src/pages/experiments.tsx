import { useState } from "react";
import { 
  useListExperiments, 
  useCreateExperiment, 
  useDeleteExperiment,
  getListExperimentsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, Trash2, FlaskConical } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  hypothesis: z.string().min(1, "Hypothesis is required"),
  stage: z.enum(["hypothesis", "experiment", "validation", "deployed", "closed"]).optional(),
});

type FormValues = z.infer<typeof schema>;

export function Experiments() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: items, isLoading } = useListExperiments();
  const createMutation = useCreateExperiment();
  const deleteMutation = useDeleteExperiment();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      hypothesis: "",
      stage: "hypothesis",
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListExperimentsQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this experiment?")) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListExperimentsQueryKey() });
          },
        }
      );
    }
  };

  const filtered = items?.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.id.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          EXPERIMENTS
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> NEW_EXPERIMENT
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary flex items-center gap-2">
                <FlaskConical className="w-4 h-4" /> NEW_EXPERIMENT
              </DialogTitle>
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
                        <Input placeholder="Experiment title..." className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hypothesis"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">HYPOTHESIS</FormLabel>
                      <FormControl>
                        <Input placeholder="What are we trying to prove?" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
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
          placeholder="Search experiments..." 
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
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">HYPOTHESIS</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">STAGE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 font-mono text-sm text-primary animate-pulse">
                  LOADING_RECORDS...
                </TableCell>
              </TableRow>
            ) : filtered?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 font-mono text-sm text-muted-foreground">
                  NO_RECORDS_FOUND
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((item) => (
                <TableRow key={item.id} className="border-border hover:bg-muted/20 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground">#{item.id}</TableCell>
                  <TableCell className="font-mono text-sm">{item.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground truncate max-w-[200px]">{item.hypothesis}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
                      {item.stage}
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
