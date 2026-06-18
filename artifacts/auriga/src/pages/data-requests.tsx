import { useState } from "react";
import { 
  useListDataRequests, 
  useCreateDataRequest,
  getListDataRequestsQueryKey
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
import { Plus, Search, Database } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.enum(["new_data", "labels", "synthetic", "experiment"]),
  status: z.enum(["pending", "in_progress", "completed", "rejected"]).optional(),
  rationale: z.string().min(1, "Rationale is required"),
  requestedVolume: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function DataRequests() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: items, isLoading } = useListDataRequests();
  const createMutation = useCreateDataRequest();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      type: "new_data",
      status: "pending",
      rationale: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDataRequestsQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const filtered = items?.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.id.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          DATA_FACTORY
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> NEW_REQUEST
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary flex items-center gap-2">
                <Database className="w-4 h-4" /> SUBMIT_DATA_REQUEST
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
                        <Input placeholder="Request title..." className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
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
                            <SelectItem value="new_data">NEW_DATA</SelectItem>
                            <SelectItem value="labels">LABELS</SelectItem>
                            <SelectItem value="synthetic">SYNTHETIC</SelectItem>
                            <SelectItem value="experiment">EXPERIMENT</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="requestedVolume"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">VOLUME</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 50,000 samples" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="rationale"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">RATIONALE</FormLabel>
                      <FormControl>
                        <Input placeholder="Why do we need this data?" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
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
          placeholder="Search requests..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border-0 bg-transparent focus-visible:ring-0 font-mono text-sm rounded-none"
        />
      </div>

      <div className="flex-1 rounded-sm border border-border bg-card overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur">
            <TableRow className="border-border">
              <TableHead className="font-mono text-[10px] text-muted-foreground w-20">ID</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TYPE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">VOLUME</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right">STATUS</TableHead>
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
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{item.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{item.requestedVolume || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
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
